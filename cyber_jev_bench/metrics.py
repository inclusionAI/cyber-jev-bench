"""Local decision metrics. All public scores are on a 0–100 scale."""

from collections import Counter
from collections.abc import Iterable, Iterator
from math import fsum
from sys import float_info

Row = tuple[int, int | None, int]


def _percentage(name: str, value: float) -> None:
    if type(value) not in (float, int) or not 0 <= value <= 100:
        raise ValueError(f"{name} must be a number between 0 and 100")


def chance_adjusted(score: float, baseline: float) -> float:
    """Rescale the improvement over a matching random baseline."""
    _percentage("score", score)
    _percentage("baseline", baseline)
    if baseline == 100:
        raise ValueError("baseline must be below 100")
    return 100 * max(0.0, (score - baseline) / (100 - baseline))


def security_index(core: float, new: float) -> float:
    """Combine two unrounded component scores for one track."""
    _percentage("core", core)
    _percentage("new", new)
    return (4 * core + new) / 5


def _weights(n: int, k: int) -> Iterator[tuple[int, float]]:
    """Relative probabilities of t successes in n trials with probability 1/k."""
    # Anchor at a mode so even a long run cannot overflow the binomial coefficients.
    mode = (n + 1) // k
    yield mode, 1.0
    weight = 1.0
    for t in range(mode, 0, -1):
        weight *= t * (k - 1) / (n - t + 1)
        if weight < float_info.min:
            break
        yield t - 1, weight
    weight = 1.0
    for t in range(mode, n):
        weight *= (n - t) / ((t + 1) * (k - 1))
        if weight < float_info.min:
            break
        yield t + 1, weight


def _random_f1(n: int, support: Counter[int]) -> float:
    """Expected macro-F1 under independent uniform guesses, in percent."""
    k = len(support)
    weights = list(_weights(n, k))
    total = fsum(w for _, w in weights)
    # For a class with g labels and t guesses, expected true positives are g*t/n.
    # Classes with the same support share the same expectation.
    frequencies = Counter(support.values())
    expected = fsum(
        count * fsum(w * (2 * g * t) / (n * (g + t)) for t, w in weights)
        for g, count in frequencies.items()
    )
    return 100 * expected / (k * total)


def evaluate(rows: Iterable[Row], metric: str = "accuracy") -> dict[str, int | float | str]:
    """Score one task from (label, prediction or None, number of classes) rows."""
    if metric not in ("accuracy", "macro-f1"):
        raise ValueError("metric must be accuracy or macro-f1")
    choices = Counter()
    support = Counter()
    guessed = Counter()
    true_positives = Counter()
    n = hits = failed = 0

    for n, (label, prediction, k) in enumerate(rows, 1):
        if type(k) is not int or k < 2:
            raise ValueError(f"row {n}: classes must be an integer of at least 2")
        if type(label) is not int or not 0 <= label < k:
            raise ValueError(f"row {n}: label must be an integer in [0, classes)")
        if prediction is not None and (type(prediction) is not int or not 0 <= prediction < k):
            raise ValueError(f"row {n}: prediction must be empty or an integer in [0, classes)")
        choices[k] += 1
        hits += prediction == label
        failed += prediction is None
        if metric == "macro-f1":
            if len(choices) != 1:
                raise ValueError(f"row {n}: macro-f1 requires a fixed class set")
            support[label] += 1
            if prediction is not None:
                guessed[prediction] += 1
                if prediction == label:
                    true_positives[label] += 1

    if n == 0:
        raise ValueError("at least one row is required")
    accuracy = 100 * hits / n
    random_accuracy = 100 * fsum(count / k for k, count in choices.items()) / n
    primary, baseline = accuracy, random_accuracy
    if metric == "macro-f1":
        if len(support) != next(iter(choices)) or min(support.values()) < 5:
            raise ValueError("macro-f1 requires at least five labels per class")
        # A missing prediction contributes to support only, hence one false negative.
        primary = fsum(
            200 * true_positives[c] / (count + guessed[c]) for c, count in support.items()
        ) / len(support)
        baseline = _random_f1(n, support)
    return {
        "n": n,
        "hits": hits,
        "failed": failed,
        "answer_rate": 100 * (n - failed) / n,
        "accuracy": accuracy,
        "random_accuracy": random_accuracy,
        "metric": metric,
        "primary": primary,
        "random_primary": baseline,
        "adjusted": chance_adjusted(primary, baseline),
    }
