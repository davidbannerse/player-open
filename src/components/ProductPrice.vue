<script setup>
import { formatPrice } from '@/utils/formatters';
import { PlayerCardProduct } from 'smucio-stream-entities';
import {defineProps, computed, getCurrentInstance} from 'vue';

const instance = getCurrentInstance();
const root = instance?.proxy?.$root;

const props = defineProps({
  product: {
    type: PlayerCardProduct,
    required: true,
  },
  selectedVariation: {
    type: PlayerCardProduct || null,
    required: false,
    default: () => null,
  },
})

const renderableProduct = computed(() => {
  if (props.selectedVariation) {
    return props.selectedVariation;
  }

  return props.product;
})

const hasVariations = computed(() => {
  return props.product.variations.length !== 0;
})

const currency = computed(() => {
  if (props.product.currency) {
    return props.product.currency;
  }

  if (hasVariations.value) {
    const productWithCurrency = props.product.variations.find(product => product.currency);
    if (productWithCurrency) {
      return productWithCurrency.currency;
    }
  }

  return null;
})
const showPrice = computed(() => {
  return renderableProduct.value.sale_price !== null || renderableProduct.value.price !== null || lowestPrice.value !== null;
})
const showFromPrice = computed(() => {
      return lowestPrice.value !== highestPrice.value && !props.selectedVariation;
})
const fromPriceLabel = computed(() => {
  return root?.tr('From :price', { ':price': formatPrice(lowestPrice.value, currency.value) });
})
const variationPrices = computed(() => {
  if (!hasVariations.value) {
    return [];
  }

  return props.product.variations
    .map(v => v.sale_price ?? v.price)
    .filter(price => price !== 0);
})
const lowestPrice = computed(() => {
  if (variationPrices.value.length === 0) {
    return null;
  }

  return Math.min(...variationPrices.value);
})
const highestPrice = computed(() => {
  if (variationPrices.value.length === 0) {
    return null;
  }

  return Math.max(...variationPrices.value);
})
</script>

<template>
  <div class="product-price">
    <div v-if="showFromPrice" class="price" v-html="fromPriceLabel" />

    <template v-else-if="showPrice">
      <template v-if="renderableProduct.sale_price !== null">
        <div class="price price--sale" v-html="formatPrice(renderableProduct.sale_price, currency)" />
        <div v-if="renderableProduct.price !== null" class="original-price" v-html="formatPrice(renderableProduct.price, currency)" />
      </template>
      <template v-else>
        <div class="price" v-html="formatPrice(renderableProduct.price ?? lowestPrice, currency)" />
      </template>
    </template>
  </div>
</template>
