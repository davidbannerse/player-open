<template>
  <div class="folder folder--dirtcart-news-feed">
    <ModuleHeader
      :module="module"
      :customTitle="title"
      :customDescription="description"
    />

    <div class="page--content">
      <div v-if="showContentLead" class="lead" v-html="contentLead" />
      <div class="content folder--dirtcart-news-feed--content" ref="theContent" />
    </div>
  </div>
</template>

<script>
import ModuleHeader from '@/components/ModuleHeader.vue';

import {
  Page,
  PlayerModule,
  PlayerModuleType,
} from 'smucio-stream-entities';

export default {
  name: 'DirtCarNewsFeed',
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
    const xml = await this.fetchNews();
    this.buildNewsFeed(xml, this.$refs.theContent);
  },
  methods: {
    async fetchNews() {
      // const apiUrl = 'https://bannerse.com/dirtcar.php?url=' + encodeURI('https://worldofoutlawsworldfinals.com/news/feed/');
      const apiUrl = 'https://static.marquardmedia.hu/dirtcar/worldofoutlawsworldfinals-news-feed.xml';
      const response = await fetch(apiUrl);
      const textResponse = await response.text();
      const parsedXMLDocument = new window.DOMParser().parseFromString(textResponse, 'text/xml');
      return parsedXMLDocument;
    },
    // buildNewsFeed(xml: XMLDocument, contentEl: HTMLElement, $store: any)
    buildNewsFeed(xml, contentEl) {
      contentEl.innerHTML = '';
      contentEl.classList.add('dirtcar-news-feed');

      const styleSheet = document.createElement('style');
      styleSheet.innerHTML = `.dirtcar-news-feed .folder--wrapper--modules { padding-left: 0; padding-right: 0; }`;

      const folderWrapperModules = document.createElement('div');
      folderWrapperModules.classList.add('folder--wrapper--modules');

      xml.querySelectorAll('item').forEach(
        (item) => {
          folderWrapperModules.appendChild(this.buildNewsFeedItem(item))
        }
      )

      const folderWrapper = document.createElement('div');
      folderWrapper.classList.add('folder--wrapper');
      folderWrapper.appendChild(folderWrapperModules);

      contentEl.appendChild(styleSheet);
      contentEl.appendChild(folderWrapper);
    },
    // buildNewsFeedItem = (newsItemXml: Element, $store: any): HTMLElement
    buildNewsFeedItem(newsItemXml) {
      const li = document.createElement('div');
      li.classList.add('module');
      li.classList.add('module--list-item');
      li.classList.add('module--page');

      const fakeEl = document.createElement('div');
      fakeEl.innerHTML = newsItemXml.querySelector('description')?.textContent ?? '';

      const img = document.createElement('img');
      img.classList.add('cover-image');
      img.classList.add('rounded');
      img.classList.add('rounded--tl');
      img.src = fakeEl.querySelector('img')?.src ?? '';

      const textual = document.createElement('div');
      textual.classList.add('textual');
      const moduleTitle = document.createElement('div');
      moduleTitle.classList.add('module-title');
      moduleTitle.textContent = newsItemXml.querySelector('title')?.textContent ?? '';
      textual.appendChild(moduleTitle);

      if (img.src.length > 0) {
        li.appendChild(img);
      }
      li.appendChild(textual);

      window.newsfeed = window.newsfeed || [];
      window.newsfeed.push(newsItemXml);

      let theContent = '&nbsp;'
      const contentTags = newsItemXml.getElementsByTagName('content:encoded');
      if ((contentTags instanceof HTMLCollection) && contentTags.length > 0) {
        theContent = contentTags[0].textContent ?? '';
      }

      theContent = '<div class="page--dirtcar-static">' + theContent + '</div>';

      li.onclick = () => {
        const playerModule = new PlayerModule({
          type: PlayerModuleType.Page,
          title: moduleTitle.textContent,
          page: new Page({
            content: theContent,
          }),
        });

        this.$store.dispatch('navigation/setCurrentModule', playerModule);
      }

      return li;
    },
  }
}
</script>
