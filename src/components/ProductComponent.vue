<script setup>
import ModuleHeader from '@/components/ModuleHeader.vue';
import ProductPrice from '@/components/ProductPrice.vue';
import StripeForm from '@/components/StripeForm.vue';
import { formatPrice } from '@/utils/formatters';
import { useStore } from 'vuex';

import { toast } from 'vue3-toastify';
import { render, h, defineProps, ref, computed, getCurrentInstance, watch, nextTick } from 'vue'
import { PlayerCardProduct, PlayerModule } from 'smucio-stream-entities';

const props = defineProps({
  module: {
    type: PlayerModule,
    required: true, 
  }
})

const store = useStore()
const { proxy } = getCurrentInstance()
const selectedVariation =  ref(null)

const product = computed(() => props.module.product);

const hasVariations = computed(() => product.value.variations.length !== 0);

const productToStripeForm = computed(() => {
  if (!hasVariations.value) return product.value;
  if (!selectedVariation.value) return null;

  return product.value.variations.find(
    (v) => v.id == selectedVariation.value && v.quantity > 0
  );
});

const currency = computed(() => {
  if (product.value.currency) return product.value.currency;

  if (hasVariations.value) {
    const productWithCurrency = product.value.variations.find((v) => v.currency);
    if (productWithCurrency) return productWithCurrency.currency;
  }
  return null;
});

const productName = computed(() => product.value.name);

const description = computed(() =>
  product.value.description
    ? product.value.description.replaceAll('\n', '<br>')
    : null
);

const imageUrl = computed(() => product.value.image?.url ?? null);

const mustSelectVariation = computed(
  () => hasVariations.value && !selectedVariation.value
);

const buttonLabel = computed(() =>
  mustSelectVariation.value ? proxy.$root.tr('Choose a variation') : proxy.$root.tr('Buy now')
);

const isModalOpened = computed(() =>
  store.getters['navigation/isInPseudoModule']
);

const renderedPrice = computed(() => {
  const element = document.createElement('div');
  const component = h(ProductPrice, {
    product: new PlayerCardProduct(product.value.toObject()),
    selectedVariation: productToStripeForm.value,
  });
  render(component, element);
  return element.innerHTML;
});

watch(
  selectedVariation, 
  (val) => {
    if (val !== null && !productToStripeForm.value) {
      toast.info('The selected variation is out of stock.');
      nextTick(() => {
        selectedVariation.value = null;
      });
    }
  }
);

function openStripeForm() {
  if (hasVariations.value && !selectedVariation.value) {
    toast.info('Please choose an available variation.');
    return;
  }
  store.dispatch('navigation/goToPseudoModule');
}

function buildVariationLabel(variation) {
  let label = `${variation.name} - `;
  if (variation.quantity > 0) {
    label += ` ${formatPrice(variation.sale_price ?? variation.price, currency.value)}`;
  } else {
    label += ` ${proxy.$root.tr('Out of stock')}`;
  }
  return label;
}
</script>

<template>
  <div class="product">
    <ModuleHeader
      :module="module"
      :customTitle="productName"
      :customDescription="renderedPrice"
    />

    <div class="product--content">
      <img v-if="imageUrl" :src="imageUrl" class="image" />
      <div v-if="hasVariations" class="variations">
        <div class="variations--label">{{ tr('Variations') }}</div>
        <v-select
          v-model="selectedVariation"
          :placeholder="tr('Choose a variation')"
          :options="product.variations"
          :reduce="item => item.id"
          :get-option-label="item => buildVariationLabel(item)"
          :searchable="false"
          :clearable="false"
        />
      </div>
      <div v-if="description" class="description" v-html="description" />
    </div>

    <div class="bottom-bar">
      <button class="subscribe-button" @click="() => openStripeForm()">
        {{ buttonLabel }}
      </button>
    </div>

    <transition name="fade-fast" mode="out-in">
      <stripe-form
        v-if="isModalOpened"
        :product="productToStripeForm"
      />
    </transition>
  </div>
</template>
