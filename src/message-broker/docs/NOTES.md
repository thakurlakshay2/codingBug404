# Part 3: Message Brokers reel

## Facts used
- Kafka share groups (queue style) production-ready in 4.2: https://kafka.apache.org/42/getting-started/upgrade/
- SQS retention 4 days default, 14 days max: https://docs.aws.amazon.com/ru_ru/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.md
- SQS fan-out needs SNS: https://encore.dev/articles/kinesis-vs-sqs
- Pulsar stateless brokers, BookKeeper storage, subscription types (third-party article): https://www.xenonstack.com/blog/apache-pulsar-architecture

## Hooks for A/B
A (used): Paise kat gaye... par order FAIL.
B: Ek email server so gaya, aur tumhara order mar gaya.
C: Tumhare Pay button ke peeche ek post office hai.

## Caption
Message Broker kya hai? SQS vs Kafka vs Pulsar, ek reel mein. Interview se pehle dekhne ke liye SAVE karo.
Tumne kaunsa use kiya hai? Comment karo. Next: Idempotency.

## Pitfalls
- --scale=0.6667 fails; use 0.6666666666666666 for 720x1280.
- Heavy scenes take about 0.5 s/frame; keep chunks near 440 frames.
