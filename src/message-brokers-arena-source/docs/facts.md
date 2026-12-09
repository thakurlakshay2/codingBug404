# Facts — Message Brokers: Kafka vs Pulsar vs Amazon SQS
**Research date:** 9 Dec 2026  
**Scope:** Current official project / vendor documentation. “Amazon” interpreted as **Amazon SQS**, following the REEL FACTORY SPEC worked example.

## Why message brokers are needed
- Producers and consumers can be decoupled: the producer publishes an event without waiting for each consumer to complete its work.
- A broker/queue can absorb bursts and allow consumers to process at their own pace.
- Durable storage, acknowledgement, retry and replay behaviour depend on the specific system and configuration; do not imply all brokers behave the same.
- Kafka documentation positions event streaming as capturing, storing, processing and routing event streams, including retrospectively. It explicitly describes producers and consumers as decoupled.
  Source: https://kafka.apache.org/43/getting-started/introduction/

## Comparison facts
### Apache Kafka (official docs 4.3)
- Kafka is an event-streaming platform, not merely a traditional task queue.
- It publishes/subscribes to event streams, stores them durably for configured retention, and processes them in real time or retrospectively.
- Topics are partitioned. Events with the same key are written to the same partition; ordering is guaranteed within a topic-partition.
- Consumers can move their offsets and reread retained events.
- Kafka supports self-managed deployments and managed offerings from vendors; “Kafka always means self-hosted” would be false.
Sources:
- https://kafka.apache.org/43/getting-started/introduction/
- https://kafka.apache.org/43/design/design/

### Apache Pulsar (official docs 4.2 / architecture docs)
- Pulsar is a multi-tenant server-to-server messaging and streaming platform.
- A Pulsar cluster has brokers, a persistent storage layer provided by Apache BookKeeper, and a metadata store.
- Broker and storage are separate layers; brokers handle producer/consumer connections, dispatch and load balancing.
- Features include multiple subscription types, geo-replication, tiered storage, and native transactions.
- Subscription behaviour matters: Shared subscriptions distribute messages but do not guarantee ordering; Key_Shared routes same-key messages to one consumer.
- Retention is configurable. By default, messages are kept while they remain in a subscription backlog; additional retention policies can preserve acknowledged messages.
Sources:
- https://pulsar.apache.org/docs/4.2.x/concepts-overview/
- https://pulsar.apache.org/docs/next/concepts-architecture-overview/
- https://pulsar.apache.org/docs/4.2.x/concepts-messaging/
- https://pulsar.apache.org/docs/4.2.x/cookbooks-retention-expiry/

### Amazon SQS
- SQS is a fully managed message queuing service.
- Standard queues provide at-least-once delivery; duplicates may occur and ordering is best-effort, not guaranteed.
- FIFO queues preserve order within each message group. Multiple message groups allow parallel processing.
- Visibility timeout temporarily hides a received message from other consumers. If it is not deleted before the timeout expires, it becomes visible again.
- A DLQ can isolate messages that repeatedly fail processing.
Sources:
- https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html
- https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fifo-queues.html
- https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html

## Decision rule (not a benchmark)
- Kafka: choose when you need a durable event log, multiple independent consumers, stream processing and replay from offsets.
- Pulsar: evaluate when you need its combination of messaging/streaming, subscription modes, multi-tenancy, geo-replication and separated storage architecture.
- SQS: choose when you want a managed AWS queue for asynchronous jobs / service decoupling and do not need Kafka-style retained event-log consumption.
This is a workload-based guide, not a universal ranking.

## What sources do not establish
- No apples-to-apples throughput, latency, cost or operational-effort benchmark was conducted. Do not claim one is fastest or cheapest.
- No official brand colour hex values were confirmed for Kafka, Pulsar or SQS in this research pass. Use neutral/mood tints, not claimed official brand colours.
- No source supports a claim that one broker is universally “best”.
