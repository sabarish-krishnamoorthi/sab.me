---
title: 'From four working days to 90 minutes: API regression as a merge gate'
summary: 'A manual API regression cycle took three engineers four working days, so it ran only before a release. I rebuilt it as about 200 self-contained automated workflows that finish in 90 minutes and run after every merge to main.'
order: 1
approvalStatus: draft
updatedAt: '2026-12-06'
role: Staff Quality Engineer, designer and builder of the suite
period: 2023 onward
stack:
  - ReadyAPI
  - Groovy
  - an internally developed API automation tool
  - GitHub Actions
evidenceIds: [F-004, F-005, F-006, F-008]
diagram:
  title: One self-contained workflow
  caption: 'Every workflow follows the same five stages and owns its data from start to finish. Generalized shape; not a diagram of any employer system.'
  steps:
    - label: Set up
      detail: Create the data this workflow needs. Depend on nothing left behind by another test.
    - label: Execute
      detail: Drive the API calls that make up one real business flow.
    - label: Validate
      detail: Assert on responses and on the resulting state, not only on status codes.
    - label: Clean up
      detail: Delete the test data and the audit records this workflow created.
    - label: Report
      detail: Publish a pass or fail result to the pipeline run for that merge.
lessons:
  - 'Cleanup is part of the test, not housekeeping. A suite that leaves data behind cannot be run often, and a suite that cannot be run often stops being trusted.'
  - 'Self-containment is what buys frequency. Once no workflow depends on another, the suite can run on every merge without a human arranging the order.'
  - 'The larger change was when regression runs, not how long it takes. Moving it from before a release to after every merge changes who finds a regression and how soon.'
limits:
  - 'No defect-escape, release-frequency or cost figures are claimed; they were not measured for this study.'
  - 'The four working days are not converted to hours, because the length of a working day is not stated in the record.'
  - 'Workflow counts are approximate.'
---

## Problem

API regression was manual. One full cycle took three engineers four working days. At that cost, regression could only happen before a release, which is the most expensive moment to learn that something broke: the change that caused it may be weeks old, and several other changes have landed on top of it.

## Constraints

- The tests exercise real API flows, so every run creates records and audit entries. A suite meant to run often has to remove what it creates, and only what it creates.
- The suite had to run unattended in the delivery pipeline, with a result attached to the merge that triggered it.
- It had to be built with the tools the team already used for API testing, so other engineers could read, extend and repair it.

## My contribution

I designed and built the automated suite. I consolidated the existing individual API test cases into about 200 workflows, defined the structure every workflow follows, and integrated the run with GitHub Actions so it starts after each feature merge to main.

## Approach and trade-offs

**One workflow, one business flow, one owner of its data.** Each workflow creates its own data, executes the flow, validates the outcome, and then deletes its test data and audit records. Nothing is shared between workflows and nothing is assumed to exist beforehand.

**The trade-off.** Self-contained workflows repeat setup work that a shared fixture would do once. I accepted that cost on purpose. Shared state makes tests order-dependent, and order-dependent tests fail for reasons unrelated to the change under test. A slower workflow that fails only when the product is wrong is worth more than a faster one that needs a person to interpret it.

**Consolidation over one-to-one conversion.** Automating each manual test case as its own script would have preserved the shape of the manual process. Grouping related checks into a workflow that mirrors a real flow kept the count near 200 and made each failure point to a business behavior.

**A gate, not a report.** The run is triggered by a merge and its result belongs to that merge. Regression became something that happens to every change, not an event scheduled before a release.
