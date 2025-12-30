<script setup>
import ModuleHeader from '@/components/ModuleHeader.vue';
import { Page, PlayerModule } from 'smucio-stream-entities';
import { isValidEmail } from '@/utils/validators';
import { ref, watch, defineProps, getCurrentInstance, computed } from 'vue';
import { toast } from "vue3-toastify";

const instance = getCurrentInstance();
const root = instance?.proxy?.$root;

const props = defineProps({
    module: {
        type: PlayerModule,
        required: true,
        validator: (value) => {
            return value instanceof PlayerModule || value instanceof Page
        },
    },
})

const name = ref('');
const email = ref('');
const checkbox = ref(false);

const nameError = ref('');
const emailError = ref('');
const checkboxError = ref('');

const nameErrorMessage = ref('');
const emailErrorMessage = ref('');

const isLoading = ref(false);

watch(name, () => clearErrors());
watch(email, () => clearErrors());
watch(checkbox, (newValue) => {
    checkbox.value = newValue;
});

const showPrivacy = computed(() => {
    return props.module.newsletter.policy_url
});

const validate = () => {
    if (name.value.length === 0) {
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

    if(checkbox.value === false) {
        checkboxError.value = true;
    } else {
        checkboxError.value = false;
    }

    return (
        !nameError.value &&
        !emailError.value &&
        !checkboxError.value
    );
};

const clearErrors = () => {
    nameError.value = false;
    emailError.value = false;
    checkboxError.value = false;
};

const submit = () => {
    try {
        if (isLoading.value) {
            return;
        }
        if (!validate()) {
            return;
        }

        isLoading.value = true;

        root?.wsClient.storeNewsletter({
            playerId: root?.playerId,
            newsletterId: props.module.newsletter.id,
            name: name.value,
            email: email.value,
        });

        toast.success(root?.tr('Successful subscribe'), {
            position: "top-center",
            autoClose: 5000,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
        });

        isLoading.value = false;
        clearErrors();
        name.value = '';
        email.value = '';
    } catch (error) {
        toast.error(root?.tr('Failed to subscribe'), {
          position: "top-center",
          autoClose: 5000,
        });
        console.error("Hiba a feliratkozáskor:", error);
    }
}
</script>


<template>
    <div class="newsletter">
        <ModuleHeader
        :module="props.module"
        divider
        />

        <div class="form--content">
            <div class="form--title">{{ tr("Subscribe to our newsletter by providing your details.") }}</div>
            <div class="form--content">
                <div class="form--fields">
                    <div class="form--field">
                        <input
                            v-model="name"
                            :class="{ error: nameError }"
                            type="text"
                            :placeholder="tr('Name')"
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
                            :placeholder="tr('Email')"
                        />
                        <div v-if="emailError" class="error-message">
                            {{ emailErrorMessage }}
                        </div>
                    </div>

                    <div class="form--checkboxes">
                        <label
                            :class="{ error: checkboxError }"
                            class="checkbox"
                            >
                        <input type="checkbox" v-model="checkbox" />
                            {{ tr('I consent to the processing of my given data') }}
                        </label>
                      <p v-if="showPrivacy">
                        <a :href="props.module.newsletter.policy_url" target="blank" style="color: #ffffff;">{{ tr('Privacy policy') }}</a>
                      </p>
                    </div>
                </div>

                <button class="button subscribe-button gloss-effect" @click="submit()">
                    <i class="icon loader white" v-if="isLoading"></i>
                    <template v-else>{{ tr('Subscribe') }}</template>
                </button>
            </div>
        </div>
    </div>
</template>