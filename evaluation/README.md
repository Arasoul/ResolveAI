# Evaluation

The project includes [workflow 08](../workflows/Customer%20Support%20AI%20-%2008%20Classification%20Evaluation.json),
which reads test cases from a configured n8n sheet named `Test_Cases` and calculates category,
urgency, and initial-route accuracy. The workflow describes a 40-case run.

Reported results supplied for this project:

| Metric | Reported result |
|---|---:|
| Category accuracy | 97.5% |
| Urgency accuracy | 87.5% |
| Initial routing accuracy | 100% |

These are reported values, not independently reproduced here. No sanitized test-case dataset or
run-results export was present in the project. The n8n sheet is external and must be accessed through
authorized project credentials. Do not export customer data or execution logs into this repository.
