---
title: 'Cost-conscious AI adoption on a quality engineering team'
summary: 'Quality engineers on my team were using up their AI usage budget within about ten days. I created reusable six-part prompt templates and a practice for matching model and reasoning effort to the task. The budget lasted longer afterward. That is an observation, not a benchmark.'
teaser: 'Six-part prompt templates and task-based model selection for a quality engineering team, and what changed.'
outcome: 'Quality engineers who had used up their AI usage budget within about ten days found it lasted longer once the templates and model-selection practice were in place.'
order: 3
approvalStatus: approved
updatedAt: '2026-12-06'
role: Staff Quality Engineer, author of the team practice
period: Current
stack:
  - Claude
  - six-part prompt templates
  - task-based model and reasoning-effort selection
evidenceIds: [F-024, F-023, F-009, F-017]
diagram:
  title: Four principles, applied in order
  caption: 'A working practice, not a product. The steps describe decisions a person makes around a prompt.'
  annotationLabel: What it means in practice
  steps:
    - label: Standardize the prompt
      detail: 'Start from a reusable six-part template: role, context, task, constraints, output format and validation.'
    - label: Optimize the context
      detail: 'Give the relevant technical information and leave out background the task does not need.'
    - label: Select the model and effort
      detail: 'Match capability and reasoning effort to the complexity and criticality of the task.'
    - label: Validate as a person
      detail: 'Review the output against requirements, engineering standards and available evidence before using it.'
lessons:
  - 'Effective adoption is not about using the most powerful model for every task. It is about choosing appropriate capability, giving meaningful context, stating clear expectations and validating the result.'
  - 'A budget that runs out early is a prompting problem before it is a pricing problem. Vague requests cost more because they are asked more than once.'
  - 'Prompting, model selection and output review work better as repeatable team practices than as individual experimentation.'
limits:
  - 'The budget observation is not a benchmark. How much longer the budget lasted was not measured, and no token, cost or time figures are claimed.'
  - 'The template shown is an illustration written for this page. The internal templates are not published.'
  - 'This is practical use of an AI assistant in engineering work. I have not delivered an AI-powered product, a production AI architecture or an AI certification.'
  - 'Generative AI, retrieval-augmented generation, agentic workflows and systematic AI evaluation are areas I am learning, not delivered work.'
---

## Problem

Quality engineers on the team were exhausting their AI usage budget within about ten days. The cause was not heavy use of a good practice; it was unstructured prompting. A vague request returns a verbose or off-target answer, pulls in more context than the task needs, and takes several attempts to reach something usable. Each retry spends the budget again. Less experienced engineers were affected most, because they had the least practice at stating a technical requirement precisely.

## Constraints

- The practice had to be light enough for engineers to follow without a tool enforcing it.
- It had to help junior team members first.
- Token use was not benchmarked, so any claim about savings has to stay an observation.
- Structured prompting supports consistency. It does not replace professional judgment, so human review had to stay in the loop.

## My contribution

I created reusable prompt templates with a fixed six-part structure and introduced them to the team, starting with API test scenario generation. I apply task-based selection of model and reasoning effort in my own work, using more capable models and deeper reasoning when the engineering problem warrants them and avoiding that overhead for routine activities.

## Approach and trade-offs

**A six-part template.** Every template has the same parts: role, context, task, constraints, output format and validation. A good prompt then does not depend on each person remembering how to write one.

### An illustration: API test scenario generation

This example was written for this page to show the structure. It is not the internal template.

An unstructured request:

```text
Generate test cases for this API.
```

The same request through the six-part structure:

```text
ROLE: Senior API quality engineer.
CONTEXT: [The endpoint specification and its acceptance criteria. Nothing else.]
TASK: List functional and negative test scenarios for this endpoint.
CONSTRAINTS: No duplicate scenarios. No explanations. Stay within the specification.
OUTPUT FORMAT: ID | Scenario | Input | Expected result
VALIDATION: List any missing or ambiguous requirement instead of guessing behavior.
```

The first version leaves the model to decide the scope, the format and how much to explain, so the answer usually needs a follow-up. The second fixes all three, and the validation line asks for gaps to be reported instead of filled with invented behavior.

**Optimize the context.** Relevant technical information goes in. Background that does not bear on the task stays out. This reduces ambiguity and avoids paying for context the model did not need.

**Select the model and the effort deliberately.** Capability and reasoning effort are matched to how complex and how critical the task is, not set to the maximum by habit.

**Validate as a person.** Output is reviewed against the technical requirements, engineering standards and available evidence before it is used.

**The trade-off.** Choosing a lighter model or lower effort can mean a second attempt on a task that turned out harder than it looked. That is the accepted cost of not paying the maximum price on every task.
