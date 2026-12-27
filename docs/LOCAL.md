# Offline scoring

The Python package version identifies the local tools. V1.0 identifies the scoring edition used by the leaderboard.

Use your own labels and predictions to evaluate one task, or check the arithmetic on aggregate scores. The tool runs locally, prints one JSON object to standard output and writes no reports to disk. Every CLI result carries `"official": false`. Local scores do not reproduce the private evaluation or establish a leaderboard rank.

Run these commands from the repository root with Python 3.10 or later. The module uses the standard library and requires no installation.

## Check a calculation

```sh
python3 -m cyber_jev_bench adjust --score 80 --baseline 50
python3 -m cyber_jev_bench index --core 75 --new 60
```

The first command yields **60** adjusted points. The second yields a **72** Security Index. These are illustrative numbers.

- `adjust` takes a primary score and the random baseline for that same metric, both on a 0–100 scale. The baseline must be below 100. The result is `max(0, 100 × (score − baseline) / (100 − baseline))`.
- `index` takes two already aggregated scores on a 0–100 scale. Use the unrounded core and new domains scores from the same track and evaluation. The Security Index is `0.8 × core + 0.2 × new`. Both components are required.

## Score a local task

Supply a UTF-8 CSV file with the exact header `label,prediction,classes`. Keep one row per decision, including failures. Use unsigned decimal integers without spaces.

| Column | Meaning |
| --- | --- |
| `label` | Correct option index, from 0 through `classes − 1` |
| `prediction` | Selected option index in the same range, or an empty field for a failed decision |
| `classes` | Number of available options on the row, at least 2 |

```sh
python3 -m cyber_jev_bench score /path/to/local.csv --metric accuracy
python3 -m cyber_jev_bench score /path/to/local.csv --metric macro-f1
```

Replace the path with `-` to read standard input. Invalid rows stop the command with exit code 2. Convert timeouts and invalid model responses to empty prediction fields before scoring. The tool cannot detect omitted rows or changes to the meaning of a class index.

### How to read the report

- `n` counts every row. `hits` counts correct predictions. `failed` counts empty predictions. The percentages `answer_rate` and `accuracy` use all rows as their denominator.
- `metric` selects the primary score in `primary`. The default is `accuracy`. `random_accuracy` is 100 times the average of `1 / classes` across rows. Option counts can vary for accuracy.
- `random_primary` is the expected primary score under independent uniform guesses. `adjusted` applies the same formula as the `adjust` command. The calculation keeps full precision until output.

### Local macro-F1 rules

Use a fixed class mapping across all rows and include at least five true labels per class. These are validation rules for this local mode. Private tasks may use other scoring rules.

For each class, let `g` count true labels, `t` count predictions of that class and `TP` count correct predictions of that class. The primary score is the mean of `200 × TP / (g + t)` across classes. A failed decision contributes one false negative for its true class.

To calculate the random baseline with `k` classes and `n` rows, the number of guesses for each class follows a binomial distribution with parameters `n` and `1/k`. Given `t` guesses, the expected number of correct guesses for that class is `g × t / n`. The evaluator averages the resulting F1 over that distribution, then across classes. This expectation can differ from random accuracy.

## Model requests

See [Request a model evaluation](../submissions/README.md) for the request format and submission channels.

### Optional local validation

To check a request locally, save the JSON object as `work/request.json` in UTF-8. Run this command from the repository root.

```sh
python3 -m cyber_jev_bench check-submission work/request.json
```

A successful check returns `"valid": true` and `"submitted": false`. The checker validates the fields and their format offline. It does not verify model access, submit a request or run an evaluation.

Each part of the model ID can contain 1–96 ASCII letters, digits, underscores, dots or hyphens. It must begin and end with a letter, digit or underscore. The checker rejects consecutive dots, consecutive hyphens and IDs ending in `.git`.

## Python API and tests

`cyber_jev_bench.evaluate(rows, metric="accuracy")` accepts an iterable of integer triples `(label, prediction, classes)` with `None` for an empty prediction. It returns aggregate metrics. The package also exports `chance_adjusted(score, baseline)` and `security_index(core, new)`.

```sh
python3 -m unittest discover -s tests
```

For the optional `cjb` command, run `python3 -m pip install -e .` in a virtual environment. Then replace `python3 -m cyber_jev_bench` with `cjb` in the scoring commands.
