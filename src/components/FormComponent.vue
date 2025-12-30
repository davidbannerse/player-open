<script setup>
import BackButton from '@/components/BackButton.vue';
import ModuleHeader from '@/components/ModuleHeader.vue';
import { PlayerModule } from 'smucio-stream-entities';
import { isValidEmail } from '@/utils/validators';
import { toast } from 'vue3-toastify';
import axios from 'axios';
import { defineProps, getCurrentInstance, onMounted, ref, computed, watch } from 'vue';

const props = defineProps({
  module: {
    type: PlayerModule,
    required: true,
  },
})

const instance = getCurrentInstance();
const root = instance?.proxy?.$root;

const name = ref('')
const email = ref('')
const phone = ref('')
const checkboxes = ref([])
const nameError = ref(false)
const emailError = ref(false)
const phoneError = ref(false)
const checkboxErrorIndex = ref([])

const nameErrorMessage = ref('')
const emailErrorMessage = ref('')
const phoneErrorMessage = ref('')

const isLoading = ref(false)
const isSubscribed = ref(false)

onMounted(() => {
  checkboxes.value = props.module.form.checkbox_labels
    ? props.module.form.checkbox_labels.map(() => false)
    : [];
});

const clearErrors = () => {
  nameError.value = false;
  emailError.value = false;
  phoneError.value = false;
  checkboxErrorIndex.value = [];
}

watch([name, email, phone], clearErrors);
watch(checkboxes, clearErrors, { deep: true })

const form = computed(() => {
  return props.module.form;
})

const validate = () => {
  if (form.value.name_enabled && name.value.length === 0) {
    nameError.value = true;
    nameErrorMessage.value = root?.tr('Name is required');
  } else {
    nameError.value = false;
  }

  if (email.value.length === 0) {
    emailError.value = true;
    emailErrorMessage.value = root?.tr('Email is required');
  } else if (!isValidEmail(email.value)) {
    emailError.value = true;
    emailErrorMessage.value = root?.tr('Invalid email');
  } else {
    emailError.value = false;
  }

  if (form.value.phone_enabled && phone.value.length === 0) {
    phoneError.value = true;
    phoneErrorMessage.value = root?.tr('Phone is required');
  } else {
    phoneError.value = false;
  }

  checkboxErrorIndex.value = [];
  checkboxes.value.forEach((checkbox, index) => {
    if (!checkbox) {
      checkboxErrorIndex.value.push(index);
    }
  });

  return (
    !nameError.value &&
    !emailError.value &&
    !phoneError.value &&
    checkboxErrorIndex.value.length === 0
  );
}

const submit = () => {
  if (isLoading.value) {
    return;
  }
  if (!validate()) {
    return;
  }

  isLoading.value = true;
  const url = process.env.VUE_APP_FORM_API_URL;

  const data = new FormData();
  data.append('id', form.value.id);
  data.append('name', name.value);
  data.append('name_required', form.value.name_enabled ? 1 : 0);
  data.append('email', email.value);
  data.append('phone', phone.value);
  data.append('phone_required', form.value.phone_enabled ? 1 : 0);
  axios
    .post(url, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    .then(() => {
      clearErrors();
      name.value = '';
      email.value = '';
      phone.value = '';
      checkboxes.value = checkboxes.value.map(() => false);
      isSubscribed.value = true;
    })
    .catch((error) => {
      toast.error(root?.tr(error.response.data.errors[0] || root?.tr('Failed to subscribe')));
    })
    .finally(() => isLoading.value = false);
}
</script>

<template>
  <div class="form">
    <ModuleHeader
      :module="module"
      :divider="true"
    />

    <div v-if="!isSubscribed" class="form--content">
      <div class="form--title">{{ form.description }}</div>
      <div class="form--fields">
        <div class="form--field" v-if="form.name_enabled">
          <input
            v-model="name"
            :class="{ error: nameError }"
            type="text"
            :placeholder="
              form.name_placeholder ? form.name_placeholder : tr('Name')
            "
          />
          <div v-if="nameError" class="error-message">
            {{ nameErrorMessage }}
          </div>
        </div>

        <div class="form--field">
          <input
            type="email"
            v-model="email"
            :class="{ error: emailError }"
            :placeholder="
              form.email_placeholder ? form.email_placeholder : tr('Email')
            "
          />
          <div v-if="emailError" class="error-message">
            {{ emailErrorMessage }}
          </div>
        </div>

        <div class="form--field" v-if="form.phone_enabled">
          <input
            v-model="phone"
            :class="{ error: phoneError }"
            type="tel"
            :placeholder="
              form.phone_placeholder ? form.phone_placeholder : tr('Phone')
            "
          />
          <div v-if="phoneError" class="error-message">
            {{ phoneErrorMessage }}
          </div>
        </div>
      </div>
      <div class="form--checkboxes">
        <label
          v-for="(checkboxLabel, index) in form.checkbox_labels"
          :class="{ error: checkboxErrorIndex.includes(index) }"
          :key="index"
          class="checkbox"
        >
          <input type="checkbox" v-model="checkboxes[index]" />
          {{ checkboxLabel }}
        </label>
      </div>
      <button class="button subscribe-button gloss-effect" @click="submit()">
        <i class="icon loader white" v-if="isLoading"></i>
        <template v-else>{{ tr('Subscribe') }}</template>
      </button>
    </div>

    <div class="form--content" v-else>
      <div class="subscribed">
        {{ tr('Thank you for subscribing!') }}
        <BackButton />
      </div>
    </div>
  </div>
</template>


