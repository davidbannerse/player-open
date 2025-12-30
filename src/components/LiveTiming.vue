<script setup>
import {defineProps} from "vue";
import {Page, PlayerModule} from "smucio-stream-entities";
import {useIso3166} from "@/composables/iso-3166";
import {useLiveTiming} from "@/composables/useLiveTiming";

const props = defineProps({
  module: {
    type: PlayerModule,
    required: true,
    validator: (value) => value instanceof PlayerModule || value instanceof Page,
  },
});

const {alpha3ToAlpha2} = useIso3166()
const {data, isPending, isError} = useLiveTiming(props.module.props.url)

const abbreviateName = fullName => {
  const [firstName, ...rest] = fullName.trim().split(' ');
  if (!firstName || rest.length === 0) return fullName;

  const lastName = rest.pop();
  const initial = firstName[0].toUpperCase();

  return `${initial}. ${lastName}`;
};

</script>

<template>
  <div class="page fullsize tw-overflow-auto tw-pb-32 tw-px-2">

    <p v-if="isPending">Loading...</p>
    <p v-else-if="isError" class="tw-text-red-500">An error occurred while fetching the data.</p>

    <template v-else>
      <h2 class="tw-text-center">{{ data.event.event_name }}</h2>

      <table class="tw-border-separate" style="border-spacing: 1rem 0;">
        <tbody>
        <tr>
          <th class="tw-w-1/2 tw-text-right">Track Name</th>
          <td>{{ data.event.track_name }}</td>
        </tr>
        <tr>
          <th class="tw-w-1/2 tw-text-right">Flag Status</th>
          <td>{{ data.event.flag_status }}</td>
        </tr>
        <tr>
          <th class="tw-w-1/2 tw-text-right">Run Type</th>
          <td>{{ data.event.run_type }}</td>
        </tr>
        </tbody>
      </table>

      <p class="tw-text-center">Click on the box to open details.</p>

      <div class="tw-flex tw-flex-col tw-gap-4" v-auto-animate>
        <details v-for="driver in data.drivers" :key="`${driver.Driver}-${driver.No}`"
                 class="tw-bg-gray-400 tw-rounded tw-bg-opacity-25">
          <summary class="tw-p-2">
          <span class="tw-flex tw-gap-2">
            <span class="tw-flex tw-flex-col tw-gap-1.5 tw-w-10">
              <span class="tw-font-bold">{{ driver.Pos }}</span>
              <span v-if="driver.Status === 'Finished'">🏁</span>
              <span v-else-if="driver.Status === 'OnTrack'">🟢</span>
              <span v-else-if="driver.Status === 'DNF'">❌</span>
              <span v-else-if="driver.Status === 'DSQ'">🔒</span>
              <span v-else/>
            </span>

            <span class="tw-flex tw-flex-col tw-gap-1.5 tw-w-32">
              <span class="tw-font-bold">{{ abbreviateName(driver.Driver) }}</span>
              <span class="tw-flex tw-gap-2 tw-items-center">
                 <img v-if="alpha3ToAlpha2(driver['Nat.'])"
                      :src="`https://flagcdn.com/${alpha3ToAlpha2(driver['Nat.'])}.svg`"
                      :alt="`Flag of ${driver['Nat.']}`"
                      class="tw-w-6"
                 />
              <span class="tw-font-bold">{{ driver.No }}</span>
              </span>
            </span>

            <span class="tw-flex tw-flex-col tw-gap-1.5 tw-w-10">
              <span>Laps</span>
              <span>{{ driver.Laps }}</span>
            </span>

            <span class="tw-flex tw-flex-col tw-gap-1.5 tw-flex-1 tw-items-center">
              <span v-if="data.event.run_type === 'Practice' && driver.Pos === '1.'">Best Lap</span>
              <span v-else-if="data.event.run_type === 'Race' && driver.Pos === '1.'">Total Tm</span>
              <span v-else>Diff</span>
              <span v-if="data.event.run_type === 'Practice' && driver.Pos === '1.'">{{
                  driver.Best_Lap
                }}</span>
              <span v-else-if="data.event.run_type === 'Race' && driver.Pos === '1.'">{{
                  driver.Total_Tm
                }}</span>
              <span v-else>{{ driver.Diff_first }}</span>
            </span>

            <span class="tw-flex tw-flex-col tw-gap-1.5 tw-items-end">
              <span v-if="data.event.run_type === 'Practice'">In Lap</span>
              <span v-else>Joker</span>
              <span v-if="data.event.run_type === 'Practice'">{{ driver.In_Lap }}</span>
              <span v-else>{{ driver.Joker }}</span>
            </span>
          </span>
          </summary>
          <div class="tw-flex tw-flex-col tw-gap-2 tw-px-2 tw-py-4">
            <div class="tw-flex tw-gap-2 tw-items-center">
              <span class="tw-w-1/3 tw-font-semibold">Full Name</span>
              <span class="tw-flex-1">{{ driver.Driver }}</span>
            </div>
            <div class="tw-flex tw-gap-2 tw-items-center">
              <span class="tw-w-1/3 tw-font-semibold">Vehicle</span>
              <span class="tw-flex-1">{{ driver.Vehicle }}</span>
            </div>
            <div class="tw-flex tw-gap-2 tw-items-center">
              <span class="tw-w-1/3 tw-font-semibold">Class</span>
              <span class="tw-flex-1">{{ driver.Class }}</span>
            </div>
          </div>
        </details>
      </div>
    </template>
  </div>
</template>

<style scoped>
* {
  color: white;
}
</style>
