import itertools
import math
import unittest

from cyber_jev_bench import chance_adjusted, evaluate, security_index


class MetricsTest(unittest.TestCase):
    def test_variable_class_counts(self):
        result = evaluate([(0, 0, 2), (2, None, 4)])
        self.assertEqual((result["n"], result["hits"], result["failed"]), (2, 1, 1))
        self.assertEqual(result["answer_rate"], 50)
        self.assertEqual(result["accuracy"], 50)
        self.assertEqual(result["random_primary"], 37.5)
        self.assertEqual(result["adjusted"], 20)

    def test_failures_are_false_negatives(self):
        rows = [(0, None, 2)] * 5 + [(1, 1, 2)] * 5
        result = evaluate(rows, "macro-f1")
        self.assertEqual(result["failed"], 5)
        self.assertEqual(result["primary"], 50)
        self.assertGreater(result["adjusted"], 0)

    def test_wrong_class_changes_both_f1_denominators(self):
        rows = [(0, 1, 2)] * 5 + [(1, 1, 2)] * 5
        result = evaluate(rows, "macro-f1")
        self.assertEqual(result["accuracy"], 50)
        self.assertAlmostEqual(result["primary"], 100 / 3)
        self.assertEqual(result["adjusted"], 0)

    def test_random_f1_by_exhaustive_enumeration(self):
        labels = (0,) * 5 + (1,) * 7
        result = evaluate(((c, c, 2) for c in labels), "macro-f1")
        # Average over every possible prediction vector for these class counts.
        total = 0.0
        for guesses in itertools.product(range(2), repeat=len(labels)):
            for c in range(2):
                tp = sum(a == c == b for a, b in zip(labels, guesses))
                total += tp / (labels.count(c) + guesses.count(c))
        expected = 100 * total / 2 ** len(labels)
        self.assertAlmostEqual(result["random_primary"], expected, places=10)
        self.assertLess(result["random_primary"], result["random_accuracy"])
        self.assertEqual(result["adjusted"], 100)

    def test_uniform_three_class_baseline(self):
        n, k = 18, 3
        rows = ((i % k, None, k) for i in range(n))
        result = evaluate(rows, "macro-f1")
        expected = sum(
            math.comb(n, t) * 2 ** (n - t) * 2 * 6 * t / (n * (6 + t))
            for t in range(n + 1)
        ) / 3**n
        self.assertAlmostEqual(result["random_primary"], 100 * expected, places=12)
        self.assertEqual(result["adjusted"], 0)

    def test_large_input(self):
        result = evaluate(((i % 2, i % 2, 2) for i in range(10_000)), "macro-f1")
        self.assertTrue(49.9 < result["random_primary"] < 50)

    def test_invalid_rows(self):
        for rows in ([], [(0, 0, 1)], [(2, 0, 2)], [(0, -1, 2)], [(0, False, 2)]):
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                evaluate(rows)
        with self.assertRaises(ValueError):
            evaluate([(0, 1, 2)], "unknown")

    def test_invalid_f1_support(self):
        for rows in (
            [(0, 0, 2)] * 10,
            [(0, 0, 2)] * 4 + [(1, 1, 2)] * 6,
            [(0, 0, 2)] * 5 + [(1, 1, 3)] * 5,
        ):
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                evaluate(rows, "macro-f1")

    def test_adjustment(self):
        for score, expected in ((0, 0), (50, 0), (80, 60), (100, 100)):
            self.assertEqual(chance_adjusted(score, 50), expected)
        with self.assertRaises(ValueError):
            chance_adjusted(100, 100)

    def test_unrounded_index(self):
        self.assertEqual(security_index(100, 0), 80)
        self.assertEqual(security_index(0, 100), 20)
        self.assertAlmostEqual(security_index(72.456, 60.001), 69.965, places=12)

    def test_invalid_percentages(self):
        for value in (-1, 101, math.nan, math.inf, True):
            for fn in (chance_adjusted, security_index):
                with self.subTest(fn=fn, value=value), self.assertRaises(ValueError):
                    fn(value, 0)
                with self.subTest(fn=fn, value=value), self.assertRaises(ValueError):
                    fn(0, value)
