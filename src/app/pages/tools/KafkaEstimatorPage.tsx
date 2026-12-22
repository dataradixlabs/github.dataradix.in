import { useMemo } from 'react';
import { getToolBySlug } from '@/app/data/tools';
import { ToolLayout } from '@/app/components/tools/ToolLayout';
import { SliderNumberInput } from '@/app/components/tools/SliderNumberInput';
import { StatCard } from '@/app/components/tools/StatCard';
import { useUrlState } from '@/lib/toolUtils';

const DEFAULTS = {
  msgPerSec: 10000,
  avgMsgBytes: 1024,
  retentionDays: 7,
  replicationFactor: 3,
  compressionRatio: 0.4,
  targetThroughputMbPerPartition: 10,
  brokers: 3,
};

function formatBytes(gb: number): string {
  if (gb >= 1024) return `${(gb / 1024).toFixed(2)} TB`;
  return `${gb.toFixed(1)} GB`;
}

export function KafkaEstimatorPage() {
  const tool = getToolBySlug('kafka-estimator')!;
  const { state, update, reset } = useUrlState(DEFAULTS);

  const result = useMemo(() => {
    const rawBytesPerSec = state.msgPerSec * state.avgMsgBytes;
    const rawMbPerSec = rawBytesPerSec / (1024 * 1024);
    const rawGbPerDay = (rawBytesPerSec * 86400) / (1024 * 1024 * 1024);
    const compressedGbPerDay = rawGbPerDay * state.compressionRatio;
    const clusterStorageGb = compressedGbPerDay * state.retentionDays * state.replicationFactor * 1.25;
    const perBrokerGb = clusterStorageGb / Math.max(1, state.brokers);

    const minPartitions = Math.max(
      state.brokers,
      Math.ceil(rawMbPerSec / Math.max(1, state.targetThroughputMbPerPartition))
    );
    const recommendedPartitions = Math.ceil(minPartitions / state.brokers) * state.brokers;

    const outboundMbPerSec = rawMbPerSec * state.compressionRatio * 2; // assume 2 consumer groups
    return {
      rawMbPerSec,
      rawGbPerDay,
      compressedGbPerDay,
      clusterStorageGb,
      perBrokerGb,
      recommendedPartitions,
      outboundMbPerSec,
    };
  }, [state]);

  return (
    <ToolLayout tool={tool} onReset={reset}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 border border-border bg-card p-6 space-y-5">
          <SliderNumberInput
            label="Messages per Second"
            value={state.msgPerSec}
            onChange={(v) => update('msgPerSec', v)}
            min={100}
            max={500000}
            step={100}
          />
          <SliderNumberInput
            label="Avg Message Size"
            value={state.avgMsgBytes}
            onChange={(v) => update('avgMsgBytes', v)}
            min={64}
            max={65536}
            step={64}
            suffix=" B"
          />
          <SliderNumberInput
            label="Retention Period"
            value={state.retentionDays}
            onChange={(v) => update('retentionDays', v)}
            min={1}
            max={90}
            step={1}
            suffix=" days"
          />
          <SliderNumberInput
            label="Replication Factor"
            value={state.replicationFactor}
            onChange={(v) => update('replicationFactor', v)}
            min={1}
            max={5}
            step={1}
          />
          <SliderNumberInput
            label="Compression Ratio"
            value={state.compressionRatio}
            onChange={(v) => update('compressionRatio', v)}
            min={0.1}
            max={1}
            step={0.05}
            hint="zstd/snappy ≈ 0.35–0.5"
          />
          <SliderNumberInput
            label="Number of Brokers"
            value={state.brokers}
            onChange={(v) => update('brokers', v)}
            min={1}
            max={30}
            step={1}
          />
          <SliderNumberInput
            label="Target Throughput / Partition"
            value={state.targetThroughputMbPerPartition}
            onChange={(v) => update('targetThroughputMbPerPartition', v)}
            min={1}
            max={50}
            step={1}
            suffix=" MB/s"
          />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              label="Total Cluster Storage"
              value={formatBytes(result.clusterStorageGb)}
              subtext="Includes 25% disk headroom"
              highlight="primary"
            />
            <StatCard
              label="Storage per Broker"
              value={formatBytes(result.perBrokerGb)}
              subtext={`Across ${state.brokers} brokers`}
            />
            <StatCard
              label="Recommended Partitions"
              value={`${result.recommendedPartitions}`}
              subtext="Evenly divisible by broker count"
              highlight="positive"
            />
            <StatCard
              label="Inbound Raw Throughput"
              value={`${result.rawMbPerSec.toFixed(2)} MB/s`}
              subtext={`Est. outbound (2 CGs): ${result.outboundMbPerSec.toFixed(2)} MB/s`}
            />
          </div>

          <div className="border border-border bg-card p-6 font-mono text-xs space-y-2.5 text-muted-foreground">
            <div className="flex justify-between">
              <span>Uncompressed Data / Day</span>
              <span className="text-foreground">{formatBytes(result.rawGbPerDay)}</span>
            </div>
            <div className="flex justify-between">
              <span>Compressed Data / Day</span>
              <span className="text-foreground">{formatBytes(result.compressedGbPerDay)}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Replicated ({state.retentionDays}d × RF {state.replicationFactor})</span>
              <span className="text-foreground">
                {formatBytes(result.compressedGbPerDay * state.retentionDays * state.replicationFactor)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Partitions per Broker</span>
              <span className="text-foreground">
                ~{Math.ceil((result.recommendedPartitions * state.replicationFactor) / Math.max(1, state.brokers))} replicas/broker
              </span>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
