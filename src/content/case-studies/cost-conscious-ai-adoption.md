---
title: 'Cost-conscious AI adoption on a quality engineering team'
summary: 'I use Claude in my engineering work, and I created reusable prompt templates and a practice for matching model and reasoning effort to the task, so that junior engineers get focused, usable output without spending tokens they do not need to. The savings are qualitative; nothing here is a measured benchmark.'
order: 3
approvalStatus: draft
updatedAt: '2026-12-06'
role: Staff Quality Engineer, author of the team practice
period: Current
stack:
  - Claude
  - prompt templates
  - task-based model and reasoning-effort selection
evidenceIds: [F-009, F-017]
diagram:
  title: Four principles, applied in order
  caption: 'A working practice, not a product. The steps describe decisions a person makes around a prompt.'
  annotationLabel: What it means in practice
  steps:
    - label: Standardize the prompt
      detail: 'Start from a reusable template: a clear task definition, a controlled output scope and a structured response format.'
    - label: Optimize the context
      detail: 'Give the relevant technical information and leave out background the task does not need.'
    - label: Select the model and effort
      detail: 'Match capability and reasoning effort to the complexity and criticality of the task.'
    - label: Validate as a person
      detail: 'Review the output against requirements, engineering standards and available evidence before using it.'
lessons:
  - 'Effective adoption is not about using the most powerful model for every task. It is about choosing appropriate capability, giving meaningful context, stating clear expectations and validating the result.'
  - 'Prompting, model selection and output review work better as repeatable team practices than as individual experimentation.'
  - 'Be exact about what is known. A qualitative improvement stated honestly is more useful than an invented percentage.'
limits:
  - 'No token, cost or time savings have been benchmarked. The reduction in unnecessary token use is a qualitative observation.'
  - 'This is practical use of an AI assistant in engineering work. I have not delivered an AI-powered product, a production AI architecture or an AI certification.'
  - 'Generative AI, retrieval-augmented generation, agentic workflows and systematic AI evaluation are areas I am learning, not delivered work.'
---

## Problem

Giving engineers access to an AI assistant does not by itself produce good results. Unstructured prompting tends to return verbose or off-target answers, pulls in more context than the task needs, and takes several attempts to reach something usable. Reaching for the most capable model and the deepest reasoning for routine work adds cost without adding quality. Less experienced engineers feel this most, because they have the least practice at stating a technical requirement precisely.

## Constraints

- The practice had to be light enough for engineers to follow without a tool enforcing it.
- It had to help junior team members first.
- Token use has not been benchmarked, so any claim about savings has to stay qualitative.
- Structured prompting supports consistency. It does not replace professional judgment, so human review had to stay in the loop.

## My contribution

I created reusable prompt templates to help junior team members communicate technical requirements to AI tools more effectively. I apply task-based selection of model and reasoning effort in my own work, using more capable models and deeper reasoning when the engineering problem warrants them and avoiding that overhead for routine activities.

## Approach and trade-offs

**Standardize the prompt.** A template gives every request the same structure: a clear task definition, the relevant context, a controlled output scope and a structured response format. A good prompt then does not depend on each person remembering how to write one.

**Optimize the context.** Relevant technical information goes in. Background that does not bear on the task stays out. This reduces ambiguity and avoids paying for context the model did not need.

**Select the model and the effort deliberately.** Capability and reasoning effort are matched to how complex and how critical the task is, not set to the maximum by habit.

**Validate as a person.** Output is reviewed against the technical requirements, engineering standards and available evidence before it is used.

**The trade-off.** Choosing a lighter model or lower effort can mean a second attempt on a task that turned out harder than it looked. That is the accepted cost of not paying the maximum price on every task.
