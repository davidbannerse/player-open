<template>
  <div class="folder folder--dirtcart-status">
    <ModuleHeader
      :module="module"
      :customTitle="title"
      :customDescription="description"
    />

    <div class="page--content">
      <div v-if="showContentLead" class="lead" v-html="contentLead" />
      <div class="content" ref="theContent" />
    </div>
  </div>
</template>

<script>
import ModuleHeader from '@/components/ModuleHeader.vue';

import {
  Page,
  PlayerModule,
} from 'smucio-stream-entities';

export default {
  name: 'DirtCarStatus',
  components: {
    ModuleHeader,
  },
  props: {
    module: {
      type: Object,
      required: true,
      validator: (value) => {
        return value instanceof PlayerModule || value instanceof Page;
      },
    },
  },
  computed: {
    page() {
      return this.module.callback_page ? this.module.callback_page : this.module;
    },
    showContentLead() {
      if (!this.module.callback_page) {
        return this.page.lead;
      } else {
        return this.module.callback_page.lead;
      }
    },
    contentLead() {
      if (!this.module.callback_page) {
        return this.page.lead;
      } else {
        return this.module.callback_page.lead;
      }
    },
  },
  async mounted() {
    const json = await this.fetchStatus();
    this.buildStatus(json, this.$refs.theContent);
  },
  methods: {
    // fetchStatus = async (): Promise<DirtCarStatusObject> => {
    async fetchStatus() {
      const apiUrl = 'https://bannerse.com/dirtcar.php?url=' + encodeURI('http://lts.worldracinggroup.com/status');
      // const apiUrl = 'https://static.marquardmedia.hu/dirtcar/status.json';
      const response = await fetch(apiUrl);
      return await response.json();
    },
    // buildStatus = (data: DirtCarStatusObject, contentEl: HTMLElement) => {
    buildStatus(data, contentEl) {
      contentEl.innerHTML = '';

      const styleSheet = document.createElement('style');
      styleSheet.innerHTML = `
      .dirtcar-status {
        margin: 0;
        padding: 0 0 30px;

        display: flex;
        flex-direction: column;
        gap: 25px;
      }

      .status-row {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }

      .status-label {
        color: #fff;
        font-size: 18px;
        font-weight: 800;
      }

      .status-value {
        color: #fff;
        font-size: 14px;
        font-weight: 400;
      }
      `;

      const status = document.createElement('div');
      status.classList.add('dirtcar-status');

      status.appendChild(this.buildStatusRow('Race:', data.race_name));
      status.appendChild(this.buildStatusRow('Class:', data.class_name));
      status.appendChild(this.buildStatusRow('Flag:', data.flag_status));
      status.appendChild(this.buildStatusRow('Laps to go:', data.laps_to_go));
      status.appendChild(this.buildStatusRow('Lead lap:', data.lead_lap));
      status.appendChild(this.buildStatusRow('Leader reference time:', data.leader_reference_time));

      contentEl.appendChild(styleSheet);
      contentEl.appendChild(status);
    },
    // const buildStatusRow = (label: string, value: string): HTMLElement => {
    buildStatusRow(label, value) {
      const row = document.createElement('div');
      row.classList.add('status-row');

      const labelEl = document.createElement('label');
      labelEl.textContent = label;
      labelEl.classList.add('status-label');
      const valueEl = document.createElement('div');
      valueEl.textContent = value;
      valueEl.classList.add('status-value');

      row.appendChild(labelEl);
      row.appendChild(valueEl);

      return row;
    },
  }
}
</script>
