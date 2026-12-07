---
title: 'From four working days to 90 minutes: automating API regression'
summary: 'A manual API regression cycle took three engineers four working days, so it ran only before a release. I rebuilt it as about 200 self-contained automated workflows that finish in 90 minutes, cover more than the manual cycle did, and are now run before each feature is merged to main.'
outcome: 'About twelve engineer-days of manual regression became a 90-minute automated run before each feature merge. The approach was extended to two more products and adopted by eight to ten further teams.'
order: 1
approvalStatus: approved
updatedAt: '2026-12-06'
role: Staff Quality Engineer, designer and builder of the suite
period: 2023 onward
stack:
  - ReadyAPI
  - Groovy
evidenceIds: [F-004, F-005, F-040, F-027, F-018, F-032, F-006, F-019, F-028, F-029, F-030]
diagram:
  title: One self-contained workflow
  caption: 'Every workflow follows the same five stages and owns its data from start to finish. Generalized shape; not a diagram of any employer system.'
  annotationLabel: What the workflow does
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
      detail: Record a clear pass or fail for the workflow in the run results.
walkthrough:
  title: 'Step through one workflow'
  note: 'Interactive demo with synthetic data. The endpoints, identifiers and records are invented to show the shape of one workflow. They are not taken from any employer system.'
  steps:
    - label: Set up
      does: Create the data this workflow needs, and keep its identifier.
      example: |
        POST /demo/accounts
        { "name": "wf-0427 test account" }
        → 201 Created   { "id": "acc-0427" }
      why: The workflow depends on nothing another test left behind, so it can run alone, in any order.
    - label: Execute
      does: Drive the API calls that make up one business flow.
      example: |
        PATCH /demo/accounts/acc-0427
        { "status": "active" }
        → 200 OK
      why: One workflow follows one real flow from start to finish, not a single isolated call.
    - label: Validate
      does: Check the response, the stored state and the audit trail.
      example: |
        GET /demo/accounts/acc-0427
        → "status": "active"            ✓
        audit entries for acc-0427
        → one "status changed" entry    ✓
      why: A 200 status alone proves little. A missing audit entry is a real defect, and a check like this is how one gets caught before merge.
      failExample: |
        GET /demo/accounts/acc-0427
        → "status": "active"            ✓
        audit entries for acc-0427
        → none found                    ✗
          expected one "status changed" entry
      failWhy: The check fails and the workflow records what it expected. It does not stop there. Cleanup still follows.
    - label: Clean up
      does: Remove the test data and the audit records this workflow created.
      example: |
        DELETE /demo/accounts/acc-0427
        → 204 No Content
        audit entries for acc-0427
        → removed
      why: Cleanup is part of the test, not housekeeping. That is what lets the suite run before every feature merge.
      failExample: |
        DELETE /demo/accounts/acc-0427
        → 204 No Content
        audit entries for acc-0427
        → none to remove
      failWhy: Cleanup runs even when a check has failed, so a failed workflow does not leave its test data behind for the next run.
    - label: Report
      does: Record a clear pass or fail for the workflow.
      example: |
        wf-0427  account activation   PASS
        set up ✓  execute ✓  validate ✓  clean up ✓
      why: About 200 workflows like this one make up the run. Each result names its workflow, so a failure points to one business flow.
      failExample: |
        wf-0427  account activation   FAIL
        set up ✓  execute ✓  validate ✗  clean up ✓
      failWhy: The failure points to one business flow, and its test data is already gone.
lessons:
  - 'Cleanup is part of the test, not housekeeping. A suite that leaves data behind cannot be run often, and a suite that cannot be run often stops being trusted.'
  - 'Automation should buy coverage, not only time. The run is shorter than the manual cycle and also tests critical and edge cases the manual cycle never reached.'
  - 'Not everything belongs in the pipeline. A 90-minute run that needs private-network access is cheaper and simpler to start by hand during feature verification than to host in CI.'
limits:
  - 'The run is not triggered by the CI pipeline. A person starts it during feature verification, before the merge to main.'
  - 'No defect-escape rate or cost figures are claimed. Release cadence changed after automation; other factors may have contributed.'
  - 'The four working days are not converted to hours, because the length of a working day is not stated in the record.'
  - 'Workflow counts are approximate.'
---

## Problem

API regression was manual. One full cycle took three engineers four working days. At that cost, regression could only happen before a release, which is the most expensive moment to learn that something broke: the change that caused it may be weeks old, and several other changes have landed on top of it. Time pressure also limited what a manual cycle could cover, so critical and edge-case scenarios were the first to be left out.

## Constraints

- The tests exercise real API flows, so every run creates records and audit entries. A suite meant to run often has to remove what it creates, and only what it creates.
- A full run needs private-network access to a database, which hosted CI runners do not have by default.
- A full run takes about 90 minutes, so running it automatically for every feature has a real compute cost.
- It had to be built with the tools the team already used for API testing, so other engineers could read, extend and repair it.

## My contribution

I was the only quality engineer on a five-person product team, and I designed and built the automated suite in ReadyAPI and Groovy. I consolidated the existing individual API test cases into about 200 workflows, defined the structure every workflow follows, and extended coverage to critical and edge-case scenarios that the manual cycle did not include.

I trained the developers to author and review workflows, so the suite is maintained by the team and not by one person. I then extended the framework to two additional products, building the base framework, the authentication flow and the initial workflows for each and showing those teams how to continue. Eight to ten further teams across the organization have since adopted the approach.

## Approach and trade-offs

**One workflow, one business flow, one owner of its data.** Each workflow creates its own data, executes the flow, validates the outcome, and then deletes its test data and audit records. Nothing is shared between workflows and nothing is assumed to exist beforehand.

**The cost of self-containment.** Self-contained workflows repeat setup work that a shared fixture would do once. I accepted that cost on purpose. Shared state makes tests order-dependent, and order-dependent tests fail for reasons unrelated to the change under test.

**Consolidation over one-to-one conversion.** Automating each manual test case as its own script would have preserved the shape of the manual process. Grouping related checks into a workflow that mirrors a real flow kept the count near 200 and made each failure point to a business behavior.

**More coverage, not the same coverage faster.** The suite covers what the team used to test by hand, and adds critical and edge-case scenarios that would otherwise not have been tested in regression at all.

**What it caught.** Before merge, the suite detected a missing audit-log generation, which matters in healthcare software, and regressions introduced while refactoring after a major requirement change.

**What changed for the team.** The manual cycle had consumed about twelve engineer-days, shared between developers and the quality engineer. With that time returned to feature work, release cadence moved from quarterly to monthly, and the team is able to release every two-week sprint.

**A cleanup defect, and what it taught.** A defect in the cleanup step once left data behind. A search test then ran across thousands of residual records and timed out. I fixed the cleanup and introduced periodic restoration of the test database to a clean baseline. It is the clearest demonstration I have of why cleanup is part of the test.

**A manual trigger, on purpose.** The run could have been wired into the CI pipeline. We chose not to. It takes about 90 minutes and needs private-network database access, so hosting it in CI for every feature would mean paying for runner time and for network plumbing. The team starts the run as part of verifying each feature, before it is merged to main. Regression moved from once before a release to once per feature, before the change reaches main, without that cost.
