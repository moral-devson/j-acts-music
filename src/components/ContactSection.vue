<script setup>
import { reactive, ref } from "vue";

defineProps({
  bookingEmail: String,
  footerSocials: Array,
});

const emit = defineEmits(["notify"]);

const booking = reactive({
  name: "",
  email: "",
  type: "Live Show / Tour Booking",
  message: "",
});

const newsletterEmail = ref("");
const sendingBooking = ref(false);
const sendingNewsletter = ref(false);

async function postEmail(payload) {
  const res = await fetch("/api/send-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    throw new Error(data.error || "Could not send email. Check your SendGrid server.");
  }
  return data;
}

async function submitBooking() {
  sendingBooking.value = true;
  try {
    await postEmail({
      formType: "booking",
      name: booking.name.trim(),
      email: booking.email.trim(),
      inquiryType: booking.type,
      message: booking.message.trim(),
    });
    emit(
      "notify",
      `Sent! Inquiry from ${booking.name.trim()} (${booking.type}) delivered via SendGrid.`
    );
    booking.name = "";
    booking.email = "";
    booking.message = "";
  } catch (err) {
    emit("notify", err.message);
  } finally {
    sendingBooking.value = false;
  }
}

async function submitNewsletter() {
  sendingNewsletter.value = true;
  try {
    await postEmail({
      formType: "newsletter",
      email: newsletterEmail.value.trim(),
    });
    emit("notify", "Subscribed! Welcome to the J-ACTS Inner Circle.");
    newsletterEmail.value = "";
  } catch (err) {
    emit("notify", err.message);
  } finally {
    sendingNewsletter.value = false;
  }
}
</script>

<template>
  <section class="section contact-section" id="contact">
    <div class="container contact-grid">
      <div class="contact-card">
        <span class="section-kicker">06 / MANAGEMENT &amp; BOOKING</span>
        <h2 class="section-title">Book a Show or Feature</h2>
        <p class="section-desc">
          For live bookings, verse/hook features, press interviews, or sync licensing, send a
          direct inquiry below.
        </p>

        <form class="booking-form" @submit.prevent="submitBooking">
          <div class="form-row">
            <div class="field">
              <label for="senderName">Your Name / Organization</label>
              <input
                id="senderName"
                v-model="booking.name"
                type="text"
                placeholder="e.g. Alex Rivera / LiveNation"
                required
              />
            </div>
            <div class="field">
              <label for="senderEmail">Email Address</label>
              <input
                id="senderEmail"
                v-model="booking.email"
                type="email"
                placeholder="you@domain.com"
                required
              />
            </div>
          </div>

          <div class="field">
            <label for="inquiryType">Inquiry Type</label>
            <select id="inquiryType" v-model="booking.type">
              <option value="Live Show / Tour Booking">Live Show / Tour Booking</option>
              <option value="Feature / Vocal Collaboration">Feature / Vocal Collaboration</option>
              <option value="Beat / Production Submission">Beat / Production Submission</option>
              <option value="Press / Sync Licensing">Press / Sync Licensing</option>
            </select>
          </div>

          <div class="field">
            <label for="senderMessage">Details (Date, City, Budget or Concept)</label>
            <textarea
              id="senderMessage"
              v-model="booking.message"
              rows="4"
              placeholder="Tell us about the event, track, or project..."
              required
            ></textarea>
          </div>

          <button type="submit" class="btn-primary btn-full" :disabled="sendingBooking">
            {{ sendingBooking ? "Sending..." : "Send Inquiry" }}
          </button>
        </form>
      </div>

      <div class="newsletter-card">
        <div class="newsletter-inner">
          <span class="section-kicker">INNER CIRCLE</span>
          <h3>Get Unreleased Snippets &amp; Early Tickets</h3>
          <p>
            Join the private list for first access to new singles, secret listening sessions, and
            limited merch drops before they sell out.
          </p>

          <form class="newsletter-form" @submit.prevent="submitNewsletter">
            <input
              v-model="newsletterEmail"
              type="email"
              placeholder="Enter your email address"
              required
              aria-label="Email address for newsletter"
            />
            <button type="submit" class="btn-primary" :disabled="sendingNewsletter">
              {{ sendingNewsletter ? "Joining..." : "Join List" }}
            </button>
          </form>

          <div class="direct-contact">
            <span class="mono-label">DIRECT MANAGEMENT</span>
            <a :href="`mailto:${bookingEmail}`">{{ bookingEmail }}</a>
          </div>

          <div class="social-row">
            <a
              v-for="soc in footerSocials"
              :key="soc.label"
              :href="soc.url"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ soc.label }}
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
