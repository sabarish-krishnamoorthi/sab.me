---
title: 'Cost-conscious AI adoption on a quality engineering team'
summary: 'I use Claude daily in engineering work, and I introduced reusable prompt templates and a simple practice for choosing model and reasoning effort by task, so that the team gets good results without spending tokens it does not need to. The savings are qualitative; nothing here is a measured benchmark.'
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
  title: Choosing how much model a task needs
  caption: 'A working practice, not a product. The steps describe a decision a person makes before sending a prompt.'
  annotationLabel: The decision
  steps:
    - label: Classify the task
      detail: 'Is this routine and well specified, or does it need multi-step reasoning?'
    - label: Pick the model
      detail: 'Lighter models for routine work. More capable models only where the task demands it.'
    - label: Set the effort
      detail: 'Low reasoning effort by default. Raise it for hard problems, not out of habit.'
    - label: Start from a template
      detail: 'A shared prompt that already carries the context, constraints and expected output.'
    - label: Review the result
      detail: 'A person checks the output before it is used. The model does not approve its own work.'
lessons:
  - 'Most waste comes from defaults. Using the most capable model at the highest effort for everything is the easy habit and the expensive one.'
  - 'Templates raise the floor. A junior engineer starting from a good prompt gets a usable answer in fewer attempts.'
  - 'Be exact about what is known. A qualitative improvement stated honestly is more useful than an invented percentage.'
limits:
  - 'No token, cost or time savings have been quantified. The reduction in unnecessary token use is a qualitative observation.'
  - 'This is practical use of an AI assistant in engineering work. I have not delivered an AI-powered product, a production AI architecture or an AI certification.'
  - 'Generative AI, retrieval-augmented generation and agentic AI are areas I am learning, not delivered work.'
---

## Problem

AI assistants became part of everyday engineering work quickly, and usage habits formed before anyone looked at cost. The common pattern is to send every question to the most capable model at the highest reasoning effort, with a prompt written from scratch each time. That produces uneven results between engineers and spends tokens on tasks that did not need them.

## Constraints

- The practice had to be light enough that engineers would follow it without a tool enforcing it.
- It had to help less experienced engineers most, since they gain the most from a good starting prompt.
- I had no measurement infrastructure for token use, so any claim about savings had to stay qualitative.

## My contribution

I wrote reusable prompt templates for the team and introduced a simple practice for choosing the model and the reasoning effort according to the task. I coach junior engineers on prompting with those templates.

## Approach and trade-offs

**Decide before you prompt.** The practice is a short decision made before sending anything, shown in the diagram: classify the task, choose the smallest model that can do it, set the effort deliberately, start from a template, and review the output.

**Templates over training.** A template carries the context, the constraints and the expected shape of the answer, so a good prompt does not depend on each person remembering how to write one. This was faster to adopt than teaching prompt writing from first principles.

**The trade-off.** Choosing a lighter model or lower effort sometimes means a second attempt on a task that turned out harder than it looked. I accept that, because the alternative is paying the maximum price on every task to avoid an occasional retry.

**Honest accounting.** I describe the outcome as fewer unnecessary tokens and better first answers for junior engineers. I do not attach a number to it, because I did not measure one.
