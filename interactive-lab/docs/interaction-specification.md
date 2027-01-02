# Quiz 1 · Phase 3 Interaction Specification

## 1. Phạm vi

Phase 3 completes the Action → After path with an interactive 2.5D Pipeline, learner-selected logging configuration, real MLflow Runs created from prepared evaluation data, the real MLflow UI, and backend assessment. It does not execute the detector or provide a synchronized Code Editor. Those belong to Phase 4.

The visual system inherits the Phase 1 foundations, palette A + D, typography, spacing, focus treatment, and motion tokens. The `outputs/` container reuses the established Lab motif. MLflow UI keeps its native appearance.

## 2. Interaction model

Use F + D + E.

| Direction | Product behavior |
|---|---|
| Select & Assign | Select fields at their source, choose a meaningful logging representation, then apply. |
| Contextual Interaction | Each 2.5D object gets a restrained physical response related to its role. |
| Configuration Center | MLflow Tracking Inspector summarizes applied choices and links back to their source. |

The shared interaction grammar is select a node, inspect information, select fields, apply, and observe the Pipeline update. No cables are dragged. The camera stays stable when changing nodes. Escape and an explicit close action dismiss the Inspector.

## 3. Pipeline map

```mermaid
flowchart LR
    A[Dataset] --> C[train.py]
    B[params.yaml] --> C
    C --> D[metrics.json]
    C --> E[Model output]
    C --> F[outputs/]
    C -. MLflow API .-> G[MLflow Tracking]
```

The training program sends logging calls to MLflow. Source files do not directly transmit themselves to the tracking server. Model output is represented as an outcome within `outputs/` in Phase 3 rather than as an extra interactive node.

## 4. States and UI behavior

| State | Sidebar | Workspace |
|---|---|---|
| 5A · Mission received | Team lead request, back link to accepted Before, one short instruction | Unselected Pipeline, no Inspector, no Run list |
| 5B · Source node selected | Mission remains visible | Source Inspector appears. Other nodes remain recognizable. |
| 5C · Logging applied | Mission remains visible | Chosen fields and connection update. Applied state is distinct from Run created. |
| 5D · Tracking overview | Mission remains visible | MLflow Inspector shows only configured groups. Each group links to its source. |
| 5E · Running | Mission remains visible | Nodes reflect backend progress. Terminal opens. Configuration controls lock while the request is active. |
| 5F · Batch complete | Mission remains visible | Show Batch summary and a link to the actual MLflow UI. |
| 6A · MLflow UI | QC request and submission affordance | Real MLflow UI for the current experiment and Batch. No pre-applied assessment filter. |
| 6B · Submit and feedback | Result and next actions | Handover popup uses visible MLflow evidence. Return paths preserve context. |

On desktop, the Inspector occupies a right-side region while leaving the Pipeline visible. At narrow widths it uses the main workspace area. Avoid showing Inspector and Terminal together. Sidebar may collapse to preserve the active tool area. Support reduced motion and keyboard focus for every interactive node.

## 5. Node interaction

| Node | Inspector content | Logging choice | Visual response |
|---|---|---|---|
| Dataset | Version, category and source facts available for the run | Searchable dataset metadata based on the versioned tracking contract | Image tray lifts a sample card |
| `params.yaml` | `shots`, `quantile` and current values | Parameters | Control board opens and the `train.py` path is emphasized |
| `metrics.json` | `recall`, `fpr` and sample values | Each field can be logged as a Metric, or the file can be saved as an Artifact. Both can be selected. | Result display illuminates |
| `outputs/` | Available output files | Select files to log as Artifacts. Summarize choices made at `metrics.json` here to avoid duplicate controls. | Folder opens to reveal selected files |
| `train.py` | Execution steps and the role of MLflow API calls | Read-only in Phase 3 | Central processing unit changes state during actual backend events |
| MLflow Tracking | Experiment, applied Parameters, Metrics, Dataset metadata and Artifacts | Review and navigate back to each source | Storage station indicates configured groups without listing omissions |

Do not make numeric values appear editable at `params.yaml` in Phase 3. Changing detector configuration is outside this phase. Keep each selected configuration draft until Apply. Closing an Inspector discards only unapplied edits. Applied configuration persists through navigation and reload.

## 6. Logging rules

- Parameters come from `params.yaml` and represent configuration values.
- Metrics are numeric evaluation outputs such as Recall and FPR.
- Dataset version is searchable metadata recorded according to one stable contract. Phase 3 should use one mechanism consistently, such as a `dataset_version` tag, and document it in the API contract.
- Artifacts are files such as `params.yaml`, `metrics.json`, or a dataset manifest. Their contents can support verification when the Artifact is present and valid. An Artifact is not a substitute for a logged Metric in the Runs table.
- No configuration is preselected. Do not show a missing-fields checklist, completion percentage, or warning before the learner sees the outcome in MLflow.
- Allow a run at any logging configuration, including an empty learner configuration. The backend may retain only minimal system identifiers needed to associate the Run with its attempt and Batch.

## 7. Execution and Batch behavior

Each Run action creates a new immutable Batch with a snapshot of the applied logging configuration. Prepared evaluation rows are written through the MLflow API. This is real tracking with precomputed training outcomes, not detector execution. A later Batch never edits metadata on earlier Runs.

Terminal messages reflect backend events and status. Disable duplicate submission while running. A service failure preserves configuration and reports failure. Do not show a successful animation or an MLflow link until Run creation is confirmed.

Runs should carry opaque attempt and Batch identifiers through tags or another queryable field. Do not expose assessment answers or canonical candidate IDs in frontend resources. Scope UI links and backend lookup to the active attempt and Batch.

## 8. After assessment

The QC task is to find the V2 Run with the highest Recall among Runs with FPR at or below 0.10. The learner receives the real MLflow UI and must perform the query. Backend assessment uses the submitted Run plus a source-of-truth record. It checks attempt ownership, Batch, finished status, dataset evidence, raw metric values, attachment or manifest evidence, and optimality against the allowed Run group.

Assessment distinguishes between a value that exists in source truth and evidence that the learner actually logged or attached. Never display source-truth dataset or values as if the Run had recorded them. Valid manifest evidence may establish dataset version when direct searchable metadata is absent. Such a submission can be accepted, while the debrief can explain the difference in searchability.

Failure responses cite only evidence available through the UI or a valid Artifact. They preserve the draft and allow another Run to be submitted. To change logging, learner returns to Pipeline and creates a new Batch. Successful submission stores the selected Run for Phase 4 handover.

## 9. Acceptance criteria

- Node actions work with pointer, keyboard and touch-sized targets.
- Pipeline connections communicate data flow without implying that source files call MLflow.
- Inspector and Terminal do not compete for the same workspace region.
- Applied logging configuration persists after reload and navigation to Before or MLflow UI.
- Each Batch records the exact configuration used. Existing Runs remain unchanged.
- Runs are created through the MLflow API and appear in the real MLflow UI.
- The UI opens the active Experiment and Batch without pre-solving the QC query.
- Backend rejects cross-attempt, wrong-Batch, unfinished, unsupported-evidence, and metric-invalid submissions.
- Missing logging is discovered through the resulting MLflow experience, not through a pre-run answer checklist.
- Team Web can implement the UI and API against versioned schemas without importing files from outside `interactive-lab/`.

## 10. Team Web handoff

Team Web needs the following artifacts before implementation begins.

- Versioned scenario payload and logging-configuration schema.
- API contracts for applying configuration, starting a Batch, polling or reading run status, opening the tool route, and submitting a Run.
- Attempt and Batch ownership rules and reset behavior.
- Event/status contract for Pipeline and Terminal synchronization.
- Design tokens and node interaction states. Keep semantic colors, spacing, focus, and reduced-motion behavior in shared frontend styles.
- Seed dataset, prepared metric rows, manifest schema, and expected evidence cases outside public frontend bundles.
- E2E cases covering empty, partial, and complete logging; Batch isolation; MLflow UI discovery; reload; return navigation; retries; and assessment feedback.
- Local setup and clean-checkout instructions. Hosting identity, access control, concurrency, storage migration, and deployment remain explicit follow-up work.
