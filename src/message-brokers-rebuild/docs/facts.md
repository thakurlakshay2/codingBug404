# Research notes — Message Brokers (checked 9 Dec 2026)

## Facts used in the reel

### Apache Kafka
- A topic is represented by partitioned logs. Records are appended to partitions and assigned offsets.
- Consumer position is tracked using offsets. A consumer can reset its position to an earlier offset and reprocess retained records; retention is configurable, so replay is bounded by the configured retention and available data.
- Current Kafka docs describe consumer offset tracking and offset reset operations.

Sources:
- https://kafka.apache.org/41/implementation/distribution/
- https://kafka.apache.org/44/operations/basic-kafka-operations/
- https://kafka.apache.org/44/configuration/consumer-configs/

### Apache Pulsar
- A Pulsar cluster has brokers, a metadata store, and a BookKeeper cluster (bookies).
- Brokers handle producer/consumer connections, dispatch and load balancing; BookKeeper provides persistent message storage.
- The reel's visual split between an upper broker layer and lower bookie layer is an architectural representation, not a claim that every deployment has only one broker or one storage node.

Sources:
- https://pulsar.apache.org/docs/5.0.x/concepts-architecture-overview/
- https://pulsar.apache.org/docs/next/administration-zk-bk/

### Amazon SQS
- SQS is a managed message queuing service.
- Standard queues provide at-least-once delivery; duplicates are possible and exact ordering is not guaranteed.
- FIFO queues preserve order within a message group. Different message groups can be processed in parallel.
- Visibility timeout makes a received message temporarily unavailable to other consumers. If it is not deleted before timeout expiry, it becomes visible again. Visibility timeout is not deletion.

Sources:
- https://aws.amazon.com/sqs/faqs/
- https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html
- https://docs.aws.amazon.com/en_en/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-understanding-logic.html

## Simplifications stated explicitly
- “Broker” is used as an accessible umbrella term in the hook; Kafka is more precisely an event-streaming platform, Pulsar is a distributed messaging and streaming platform, and SQS is a managed queue service.
- Kafka's log is shown as three rails for visual clarity. Real topics can have a configurable number of partitions distributed across brokers.
- Pulsar is shown as broker nodes above BookKeeper bookies. Metadata/coordination is omitted from the main scene to keep the visual legible.
- SQS is shown as one queue with a single message hidden during visibility timeout. Real delivery and concurrency behaviour depends on queue type, consumers, message groups and configuration.
- The keeper card is a starting heuristic, not a benchmark or universal recommendation.

## What the sources do not establish
- No performance ranking, throughput number, latency number, price comparison or universal “best” product is claimed.
- No claim that Pulsar is always easier to scale, Kafka always faster, or SQS always cheaper is made.
- Kafka and Pulsar product colour values are not asserted as official brand colours.
