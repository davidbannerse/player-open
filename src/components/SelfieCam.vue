<script setup>
import {usePostHog} from "@/composables/posthog";
import { defineEmits, defineProps, getCurrentInstance, onMounted, onBeforeUnmount, ref, computed} from "vue";
import ModuleHeader from "@/components/ModuleHeader.vue";
import axios from "axios";
import { Page, PlayerModule } from "smucio-stream-entities";
import { toast } from "vue3-toastify";
import "vue3-toastify/dist/index.css";
import imageCompression from "browser-image-compression";
import { useRouter } from 'vue-router';
import RewardMixin from '@/mixins/Reward.js';
import { useStore } from 'vuex';

const router = useRouter();
const {creditReward} = RewardMixin.methods
const store = useStore()

const goBack = () => {
  // Stop all media tracks before navigating back
  if (stream.value) {
    stream.value.getTracks().forEach(track => {
      track.stop();
    });
    stream.value = null;
  }
  router.back();
};

const root = getCurrentInstance()?.proxy?.$root

const props = defineProps({
  module: {
    type: PlayerModule,
    required: true,
    validator: (value) => value instanceof PlayerModule || value instanceof Page,
  },
});

defineEmits(["setFullWidth"]);

const {posthog} = usePostHog()

const video = ref(null);
const canvas = ref(null);
const imageSrc = ref(null);
const isCaptured = ref(false);
const stream = ref(null);
const facingMode = ref("user"); 
const zoom = ref(1);
const fileInput = ref(null);
const isUploading = ref(false);
const hasSubmitted = ref(false);
const items = ref([]);

const useFrame = computed(() => {
  return props.module.selfie_cam?.isFrame === true && 
         typeof props.module.selfie_cam?.frame_overlay_base64 === 'string' && 
         props.module.selfie_cam?.frame_overlay_base64.length > 0;
});
const frameOverlayBase64 = computed(() => props.module.selfie_cam?.frame_overlay_base64 ?? '');

const startCamera = async () => {
  try {
    stream.value = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { min: 1280, ideal: 1920, max: 3840 },
        height: { min: 720, ideal: 1080, max: 2160 },
        frameRate: { min: 30, ideal: 30 },
        aspectRatio: { ideal: 9 / 16 },
        facingMode: facingMode.value,
        focusMode: "continuous",
        noiseSuppression: true,
      },
      audio: true,
    });

    if (video.value) {
      video.value.srcObject = stream.value;
    }

    applyZoom(zoom.value);
  } catch (error) {
    console.error("No camera access", error);
  }
};

const switchCamera = async () => {
  isCaptured.value = false;
  
  // Stop current stream
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop());
    stream.value = null;
  }
  
  // Switch camera mode
  facingMode.value = facingMode.value === "user" ? "environment" : "user";
  
  // Start new camera stream
  try {
    stream.value = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { min: 1280, ideal: 1920, max: 3840 },
        height: { min: 720, ideal: 1080, max: 2160 },
        frameRate: { min: 30, ideal: 30 },
        aspectRatio: { ideal: 9 / 16 },
        facingMode: facingMode.value,
        focusMode: "continuous",
        noiseSuppression: true,
      },
      audio: true,
    });

    if (video.value) {
      video.value.srcObject = stream.value;
    }

    applyZoom(zoom.value);
  } catch (error) {
    console.error("Camera switch failed:", error);
    toast.error("Failed to switch camera. Please try again.");
  }
};

const applyZoom = (zoomLevel) => {
  zoom.value = zoomLevel;
  let track = stream.value?.getVideoTracks()[0];
  if (track) {
    const capabilities = track.getCapabilities();
    if (capabilities.zoom) {
      track.applyConstraints({ advanced: [{ zoom: zoom.value }] });
    }
  }
};

const triggerFileUpload = () => {
  fileInput.value.click();
};

const handleFileUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast.error("Invalid file type! Please upload an image.");
    return;
  }

  try {
    const options = {
      maxSizeMB: 0.5,
      initialQuality: 0.9,
      alwaysKeepResolution: true,
      useWebWorker: true,   
    };

    const compressedFile = await imageCompression(file, options);

    const reader = new FileReader();
    reader.onloadend = () => {
      imageSrc.value = reader.result;
      isCaptured.value = true;
    };
    reader.readAsDataURL(compressedFile);
  } catch (error) {
    console.error("Image compression failed:", error);
    toast.error("Image compression failed. Please try again.");
  }
};

const triggerEmojiBlast = () => {
  const emojis = ['🏎️', '🏁', '🏆', '🚗', '🏎️', '🏁', '🏆', '🚗'];
  // Create multiple emojis for a fireworks effect
  for (let i = 0; i < 24; i++) {
    const itemId = generateItemId();
    const angle = (i * 15) % 360; // Evenly spread in a circle
    const distance = 120 + Math.random() * 60; // Reduced spread distance
    const randomDelay = Math.random() * 0.3;
    const randomScale = 0.8 + Math.random() * 0.4;
    const initialVelocity = 1.5 + Math.random() * 0.5; // Reduced initial velocity
    const gravity = 0.4 + Math.random() * 0.2; // Reduced gravity effect

    items.value.push({
      id: itemId,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      classes: ['emoji-blast-item', 'firework-blast'],
      style: {
        '--angle': `${angle}deg`,
        '--distance': `${distance}%`,
        '--delay': `${randomDelay}s`,
        '--scale': randomScale,
        '--duration': `${2 + Math.random() * 0.5}s`, // Slower animation
        '--initial-velocity': initialVelocity,
        '--gravity': gravity
      }
    });
    setTimeout(() => {
      items.value = items.value.filter((e) => e.id !== itemId);
    }, 5000);
  }
};

const generateItemId = () => {
  return (Math.random() + 1).toString(36).substring(7);
};

const save = async () => {
  if (isUploading.value || hasSubmitted.value) return;
  isUploading.value = true;

  let toastId = toast.loading("⏳ Uploading...");

  try {
    if (!imageSrc.value) {
      toast.update(toastId, { render: "No image to upload!", type: "error", isLoading: false, autoClose: 3000 });
      isUploading.value = false;
      return;
    }

    await axios.post(process.env.VUE_APP_SELFIE_URL, {
      playerId: root?.playerId,
      selfieId: props.module?.selfie_cam?.id,
      file: imageSrc.value,
      fileType: "image",
    });

    toast.update(toastId, { render: "Image uploaded successfully!", type: "success", isLoading: false, autoClose: 3000 });

    posthog.capture('selfie', {type: 'image'});
    creditReward(props.module, store)

    hasSubmitted.value = true;
    setTimeout(() => {
      discard(); // Prevent another submission until a new photo is taken
    }, 3000);

  } catch (error) {
    console.error("Upload error:", error);
    toast.update(toastId, { render: "Upload failed!", type: "error", isLoading: false, autoClose: 3000 });
  }

  isUploading.value = false;
};

const discard = async () => {
  isCaptured.value = false;
  imageSrc.value = null;
  hasSubmitted.value = false;
  await startCamera();
};

const download = async () => {
  if (!imageSrc.value) return;

  // Create an offscreen canvas
  const img = new window.Image();
  img.src = imageSrc.value;
  await new Promise((resolve) => { img.onload = resolve; });

  // Use the same canvas as capturePhoto
  const c = canvas.value;
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  
  // Draw the captured image
  ctx.drawImage(img, 0, 0, c.width, c.height);

  // Only draw frame if useFrame is true
  if (useFrame.value) {
    const frameImg = new window.Image();
    frameImg.src = frameOverlayBase64.value;
    await new Promise((resolve) => { frameImg.onload = resolve; });

    // Calculate frame dimensions to match selfie width
    const frameWidth = c.width;
    const frameHeight = (frameImg.height * frameWidth) / frameImg.width;

    // Position frame at the top
    const y = 0;

    // Draw the frame
    ctx.drawImage(frameImg, 0, y, frameWidth, frameHeight);
  }

  c.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `selfie-${new Date().getTime()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Show success message and navigate back
    toast.success("Image downloaded successfully!");
    triggerEmojiBlast();
    setTimeout(() => {
      goBack();
      creditReward(props.module, store);
    }, 1500);
  }, 'image/jpeg', 0.95);
};

const capturePhoto = async () => {
  if (!canvas.value || !video.value) {
    console.error("Canvas or Video element not found.");
    return;
  }

  const context = canvas.value.getContext("2d");
  if (!context) {
    console.error("Canvas context is missing.");
    return;
  }

  const targetWidth = video.value.videoWidth;
  const targetHeight = video.value.videoHeight;

  if (targetWidth === 0 || targetHeight === 0) {
    console.error("Video stream is not ready!");
    return;
  }

  canvas.value.width = targetWidth;
  canvas.value.height = targetHeight;

  context.clearRect(0, 0, targetWidth, targetHeight);

  // Create image bitmap from video frame
  const imageBitmap = await createImageBitmap(video.value);
  
  // Flip for front camera
  if (facingMode.value === "user") {
    context.translate(targetWidth, 0);
    context.scale(-1, 1);
  }

  // Draw the image bitmap
  context.drawImage(imageBitmap, 0, 0, targetWidth, targetHeight);

  // Convert to blob and compress
  canvas.value.toBlob(async (blob) => {
    if (!blob) return;

    try {
      const options = {
        maxSizeMB: 1,           // Increased from 0.5
        initialQuality: 0.95,   // Increased from 0.9
        alwaysKeepResolution: true,
        useWebWorker: true,
      };

      const compressedBlob = await imageCompression(blob, options);
      const reader = new FileReader();
      reader.onloadend = () => {
        imageSrc.value = reader.result;
        isCaptured.value = true;
        triggerEmojiBlast(); // Add emoji blast here
      };
      reader.readAsDataURL(compressedBlob);
    } catch (error) {
      console.error("Image compression failed:", error);
    }
  }, "image/jpeg", 0.95);  // Increased from 0.9
};

onMounted(() => {
  startCamera();
});

onBeforeUnmount(() => {
  if (stream.value) {
    stream.value.getTracks().forEach((track) => track.stop());
  }
});
</script>

<template>
  <ModuleHeader
    :module="props.module"
    divider
    v-show="false"
  />

  <div class="camera-container" ref="cameraContainer">
    <div v-for="item in items" :key="'item--' + item.id" :class="item.classes" :style="item.style">
      <span class="emoji">{{ item.emoji }}</span>
    </div>
    <button class="close-btn" @click="goBack">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
        <path fill="white" d="M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z"/>
      </svg>
    </button>

    <video v-if="!isCaptured" ref="video" autoplay muted playsinline :class="{ mirrored: facingMode === 'user' }"></video>
    <div v-if="!isCaptured && useFrame" class="overlay-frame" :style="{ backgroundImage: `url(${frameOverlayBase64})` }"></div>
    <div v-if="isCaptured" class="captured-container">
      <img :src="imageSrc" alt="Captured Image" class="captured-image" />
      <div v-if="useFrame" class="overlay-frame" :style="{ backgroundImage: `url(${frameOverlayBase64})` }"></div>
    </div>

    <input type="file" ref="fileInput" accept="image/*" @change="handleFileUpload" style="display: none" />

    <div class="controls-wrapper">
      <div v-if="!isCaptured" class="zoom-controls">
        <button @click="applyZoom(1)" :class="{ active: zoom === 1 }">1x</button>
        <button @click="applyZoom(1.5)" :class="{ active: zoom === 1.5 }">1.5x</button>
        <button @click="applyZoom(2)" :class="{ active: zoom === 2 }">2x</button>
      </div>

      <div v-if="!isCaptured" class="camera-bottom-controls">
        <button class="upload-btn" @click="triggerFileUpload"></button>

        <button v-on:click.prevent="capturePhoto()" 
          class="camera-btn"
        >
        </button>

        <button class="switch-camera-btn" @click="switchCamera"></button>
      </div>

      <div v-if="isCaptured" class="captured-action-buttons">
        <button v-on:click.prevent="save" class="action-btn save-btn" :disabled="isUploading"></button>
        <button v-on:click.prevent="download" class="action-btn download-btn"></button>
        <button v-on:click.prevent="discard" class="action-btn discard-btn"></button>
      </div>
    </div>
    
    <canvas ref="canvas" style="display: none;"></canvas>
  </div>
</template>

<style scoped>
.camera-container {
  background-color: black;
}

video {
  width: 100%;
  min-height: 100%;
  object-fit: contain;
  background: black;
  display: block;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  transition: opacity 0.1s ease;
}

video.mirrored {
  transform: translate(-50%, -50%) scaleX(-1);
}

.captured-image {
  width: 100%;
  height: auto;
  max-height: 100vh;
  object-fit: contain;
  background: black;
  display: block;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  transition: opacity 0.1s ease;
}

.overlay-frame {
  position: absolute;
  top: 6%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  pointer-events: none;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  z-index: 1;
}

.controls-wrapper {
  position: absolute;
  bottom: 0;
  width: 90%;
  left: 50%;
  transform: translateX(-50%);
}

.zoom-controls {
  position: relative;
  margin-top: 0.5em;
  margin-bottom: 0.5em;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  justify-content: center;
  gap: 1em;
}

.zoom-controls button {
  width: 25px;
  height: 25px;
  border-radius: 50%;
  color: white;
  background-color: rgba(255, 255, 255, 0.25);
  font-size: 0.8em;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.zoom-controls button.active {
  background: white;
  color: black;
}

.camera-bottom-controls {
  position: relative;
  width: 100%;
  margin-top: 0.5em;
  margin-bottom: 1em;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.camera-btn {
  width: 50px;
  height: 50px;
  background: white;
  border-radius: 50%;
  border: 2px solid rgba(0, 0, 0, 0.75);
  position: relative;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease;
}

.camera-btn::before {
  content: "";
  position: absolute;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 3px solid rgb(255, 255, 255);
}

.upload-btn{
  width: 40px;
  height: 40px;
  background: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NDggNTEyIj48IS0tIUZvbnQgQXdlc29tZSBGcmVlIDYuNy4yIGJ5IEBmb250YXdlc29tZSAtIGh0dHBzOi8vZm9udGF3ZXNvbWUuY29tIExpY2Vuc2UgLSBodHRwczovL2ZvbnRhd2Vzb21lLmNvbS9saWNlbnNlL2ZyZWUgQ29weXJpZ2h0IDIwMjUgRm9udGljb25zLCBJbmMuLS0+PHBhdGggZmlsbD0iI2ZmZmZmZiIgZD0iTTI0Ni42IDkuNGMtMTIuNS0xMi41LTMyLjgtMTIuNS00NS4zIDBsLTEyOCAxMjhjLTEyLjUgMTIuNS0xMi41IDMyLjggMCA0NS4zczMyLjggMTIuNSA0NS4zIDBMMTkyIDEwOS4zIDE5MiAzMjBjMCAxNy43IDE0LjMgMzIgMzIgMzJzMzItMTQuMyAzMi0zMmwwLTIxMC43IDczLjQgNzMuNGMxMi41IDEyLjUgMzIuOCAxMi41IDQ1LjMgMHMxMi41LTMyLjggMC00NS4zbC0xMjgtMTI4ek02NCAzNTJjMC0xNy43LTE0LjMtMzItMzItMzJzLTMyIDE0LjMtMzIgMzJsMCA2NGMwIDUzIDQzIDk2IDk2IDk2bDI1NiAwYzUzIDAgOTYtNDMgOTYtOTZsMC02NGMwLTE3LjctMTQuMy0zMi0zMi0zMnMtMzIgMTQuMy0zMiAzMmwwIDY0YzAgMTcuNy0xNC4zIDMyLTMyIDMyTDk2IDQ0OGMtMTcuNyAwLTMyLTE0LjMtMzItMzJsMC02NHoiLz48L3N2Zz4=")
    no-repeat center center;
  background-size: 50%;
  background-color: rgba(0, 0, 0, 0.4);
  border-radius: 50%;
  border: none;
  cursor: pointer;
  transition: background 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-btn:hover {
  background-color: rgba(0, 0, 0, 0.6);
}

.switch-camera-btn {
  width: 40px;
  height: 40px;
  background: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48IS0tIUZvbnQgQXdlc29tZSBGcmVlIDYuNy4yIGJ5IEBmb250YXdlc29tZSAtIGh0dHBzOi8vZm9udGF3ZXNvbWUuY29tIExpY2Vuc2UgLSBodHRwczovL2ZvbnRhd2Vzb21lLmNvbS9saWNlbnNlL2ZyZWUgQ29weXJpZ2h0IDIwMjUgRm9udGljb25zLCBJbmMuLS0+PHBhdGggZmlsbD0iI2ZmZmZmZiIgZD0iTTE0Mi45IDE0Mi45Yy0xNy41IDE3LjUtMzAuMSAzOC0zNy44IDU5LjhjLTUuOSAxNi43LTI0LjIgMjUuNC00MC44IDE5LjVzLTI1LjQtMjQuMi0xOS41LTQwLjhDNTUuNiAxNTAuNyA3My4yIDEyMiA5Ny42IDk3LjZjODcuMi04Ny4yIDIyOC4zLTg3LjUgMzE1LjgtMUw0NTUgNTVjNi45LTYuOSAxNy4yLTguOSAyNi4yLTUuMnMxNC44IDEyLjUgMTQuOCAyMi4ybDAgMTI4YzAgMTMuMy0xMC43IDI0LTI0IDI0bC04LjQgMGMwIDAgMCAwIDAgMEwzNDQgMjI0Yy05LjcgMC0xOC41LTUuOC0yMi4yLTE0LjhzLTEuNy0xOS4zIDUuMi0yNi4ybDQxLjEtNDEuMWMtNjIuNi02MS41LTE2My4xLTYxLjItMjI1LjMgMXpNMTYgMzEyYzAtMTMuMyAxMC43LTI0IDI0LTI0bDcuNiAwIC43IDBMMTY4IDI4OGM5LjcgMCAxOC41IDUuOCAyMi4yIDE0LjhzMS43IDE5LjMtNS4yIDI2LjJsLTQxLjEgNDEuMWM2Mi42IDYxLjUgMTYzLjEgNjEuMiAyMjUuMy0xYzE3LjUtMTcuNSAzMC4xLTM4IDM3LjgtNTkuOGM1LjktMTYuNyAyNC4yLTI1LjQgNDAuOC0xOS41czI1LjQgMjQuMiAxOS41IDQwLjhjLTEwLjggMzAuNi0yOC40IDU5LjMtNTIuOSA4My44Yy04Ny4yIDg3LjItMjI4LjMgODcuNS0zMTUuOCAxTDU3IDQ1N2MtNi45IDYuOS0xNy4yIDguOS0yNi4yIDUuMlMxNiA0NDkuNyAxNiA0NDBsMC0xMTkuNiAwLS43IDAtNy42eiIvPjwvc3ZnPg==")
    no-repeat center center;
  background-size: 60%;
  background-color: rgba(0, 0, 0, 0.4);
  border-radius: 50%;
  border: none;
  cursor: pointer;
  transition: background 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.switch-camera-btn:hover {
  background-color: rgba(0, 0, 0, 0.6);
}

.save-btn {
  width: 40px;
  height: 40px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 448 512'%3E%3Cpath fill='white' d='M438.6 105.4c12.5 12.5 12.5 32.8 0 45.3l-256 256c-12.5 12.5-32.8 12.5-45.3 0l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L160 338.7 393.4 105.4c12.5-12.5 32.8-12.5 45.3 0z'/%3E%3C/svg%3E")
  no-repeat center center;
  background-size: 50%;
  background-color: rgba(0, 0, 0, 0.4);
  border-radius: 50%;
  border: none;
  cursor: pointer;
  transition: background 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.save-btn:hover {
  background-color: rgba(0, 0, 0, 0.6);
}

.discard-btn {
  width: 40px;
  height: 40px;
  background: url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzODQgNTEyIj48IS0tIUZvbnQgQXdlc29tZSBGcmVlIDYuNy4yIGJ5IEBmb250YXdlc29tZSAtIGh0dHBzOi8vZm9udGF3ZXNvbWUuY29tIExpY2Vuc2UgLSBodHRwczovL2ZvbnRhd2Vzb21lLmNvbS9saWNlbnNlL2ZyZWUgQ29weXJpZ2h0IDIwMjUgRm9udGljb25zLCBJbmMuLS0+PHBhdGggZmlsbD0iI2ZmZmZmZiIgZD0iTTM0Mi42IDE1MC42YzEyLjUtMTIuNSAxMi41LTMyLjggMC00NS4zcy0zMi44LTEyLjUtNDUuMyAwTDE5MiAyMTAuNyA4Ni42IDEwNS40Yy0xMi41LTEyLjUtMzIuOC0xMi41LTQ1LjMgMHMtMTIuNSAzMi44IDAgNDUuM0wxNDYuNyAyNTYgNDEuNCAzNjEuNGMtMTIuNSAxMi41LTEyLjUgMzIuOCAwIDQ1LjNzMzIuOCAxMi41IDQ1LjMgMEwxOTIgMzAxLjMgMjk3LjQgNDA2LjZjMTIuNSAxMi41IDMyLjggMTIuNSA0NS4zIDBzMTIuNS0zMi44IDAtNDUuM0wyMzcuMyAyNTYgMzQyLjYgMTUwLjZ6Ii8+PC9zdmc+) 
  no-repeat center center;
  background-size: 50%;
  background-color: rgba(0, 0, 0, 0.4);
  border-radius: 50%;
  border: none;
  cursor: pointer;
  transition: background 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.discard-btn:hover {
  background-color: rgba(0, 0, 0, 0.6);
}

.close-btn {
  position: absolute;
  top: 20px;
  left: 20px;
  width: 40px;
  height: 40px;
  background-color: rgba(0, 0, 0, 0.4);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  transition: background-color 0.3s ease;
}

.close-btn:hover {
  background-color: rgba(0, 0, 0, 0.6);
}

.close-btn svg {
  width: 20px;
  height: 20px;
}

.captured-action-buttons {
  position: absolute;
  bottom: 20%;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 1em;
  justify-content: center;
  align-items: center;
  margin-bottom: 2em;
}

.download-btn {
  width: 40px;
  height: 40px;
  background: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48IS0tIUZvbnQgQXdlc29tZSBGcmVlIDYuNy4yIGJ5IEBmb250YXdlc29tZSAtIGh0dHBzOi8vZm9udGF3ZXNvbWUuY29tIExpY2Vuc2UgLSBodHRwczovL2ZvbnRhd2Vzb21lLmNvbS9saWNlbnNlL2ZyZWUgQ29weXJpZ2h0IDIwMjUgRm9udGljb25zLCBJbmMuLS0+PHBhdGggZmlsbD0iI2ZmZmZmZiIgZD0iTTI1NiAwYTI1NiAyNTYgMCAxIDAgMCA1MTJBMjU2IDI1NiAwIDEgMCAyNTYgMHpNMjQ0LjcgMzk1LjNsLTExMi0xMTJjLTQuNi00LjYtNS45LTExLjUtMy41LTE3LjRzOC4zLTkuOSAxNC44LTkuOWw2NCAwIDAtOTZjMC0xNy43IDE0LjMtMzIgMzItMzJsMzIgMGMxNy43IDAgMzIgMTQuMyAzMiAzMmw0IDk2IDY0IDBjNi41IDAgMTIuMyAzLjkgMTQuOCA5LjlzMS4xIDEyLjktMy41IDE3LjRsLTExMiAxMTJjLTYuMiA2LjItMTYuNCA2LjItMjIuNiAweiIvPjwvc3ZnPg==")
    no-repeat center center;
  background-size: 100%;
  background-color: rgba(0, 0, 0, 0.4);
  border-radius: 50%;
  border: none;
  cursor: pointer;
  transition: background 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.download-btn:hover {
  background-color: rgba(0, 0, 0, 0.6);
}

.emoji-blast-item {
  position: absolute;
  bottom: 20%;
  left: 50%;
  transform: translateX(-50%);
  opacity: 0;
  z-index: 1000;
  pointer-events: none;
  will-change: transform;
}

.emoji-blast-item .emoji {
  font-size: 48px;
  display: block;
}

.firework-blast {
  animation: firework-blast var(--duration) cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
  animation-delay: var(--delay);
}

@keyframes firework-blast {
  0% {
    transform: translate(-50%, 0) scale(0);
    opacity: 1;
  }
  20% {
    opacity: 1;
  }
  50% {
    transform: 
      translate(
        calc(-50% + cos(var(--angle)) * var(--distance) * var(--initial-velocity)),
        calc(sin(var(--angle)) * var(--distance) * var(--initial-velocity) - 40%)
      )
      scale(var(--scale));
    opacity: 1;
  }
  100% {
    transform: 
      translate(
        calc(-50% + cos(var(--angle)) * var(--distance) * var(--initial-velocity) * 1.1),
        calc(sin(var(--angle)) * var(--distance) * var(--initial-velocity) + var(--gravity) * 80%)
      )
      scale(calc(var(--scale) * 0.8));
    opacity: 0;
  }
}

/* Remove old animation classes */
.emoji-blast-item.shake-x-1,
.emoji-blast-item.shake-x-2,
.emoji-blast-item.shake-x-3,
.emoji-blast-item.shake-y-1,
.emoji-blast-item.shake-y-2,
.emoji-blast-item.shake-y-3,
.emoji-blast-item.shake-x-delay-1,
.emoji-blast-item.shake-x-delay-2,
.emoji-blast-item.shake-x-delay-3,
.emoji-blast-item.shake-y-delay-1,
.emoji-blast-item.shake-y-delay-2,
.emoji-blast-item.shake-y-delay-3 {
  animation: none;
}

/* Remove old keyframes */
@keyframes shake-x-1 { }
@keyframes shake-x-2 { }
@keyframes shake-x-3 { }
@keyframes shake-y-1 { }
</style>