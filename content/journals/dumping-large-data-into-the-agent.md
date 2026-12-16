# Dumping Large Data into the Agent

We have a good idea to implement a credit analyst agent so that credit analysts' workloads can be reduced. By using our own agentic AI, we can safeguard our customers' privacy—preventing data from going out to public AI—as well as our own internal privacy. Not only that, our credit analysts can make informed decisions on requested loans.

## Current Position

Currently, our agent can extract data from multiple small and medium-sized files. Our agent can also fetch data from a vector database containing the guidelines and instructions that the agent must follow. Then, we use those two sources to construct context for the LLM to make an informed decision.

## Current Problem

To be able to provide a good decision, the agent needs to reference more files of a much larger size than in our current implementation. Additionally, a very wide range of file types will be included among those files:

- **Diluted Decisions:** Dumping all of those files into a single context will generate a diluted, weak decision rather than a well-informed one.
- **Privacy Exposure:** Dumping all of those raw files into the LLM would expose customers' PII and other confidential information, directly violating the core value we need to provide.

## Current Proposed Solution

Fortunately, we can reuse some parts of the current implementation. Our main focus will be re-engineering the context and data preparation pipeline:

1. **Archive Ingestion:** The user-imported data will be in ZIP format and stored on the server file system. Our system will extract that ZIP archive and read through the files.
2. **Content Routing:** The system will differentiate between extractable text and images:
   - **Extractable Text:** Routed to the standard text extraction flow _(Note: specify the missing tool or method name here)_.
   - **Images:** Routed to the VLM-powered extraction flow.
3. **Vector Indexing & Retrieval:** That extracted data will be saved to the vector database. By doing so, large quantities of data will be chunked and parsed accordingly and can be retrieved via semantic search when generating section-by-section recommendations.
