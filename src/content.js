// Shared by the homepage and api/chat.js.
export const hero = {
  title: ["Come home", "hands-free."],
  text: "We’re building MyLynkr to open your garage as you pull in and close it when you drive away.",
};

export const garage = {
  title: "Meet the Garage Module.",
  text: [
    "The module is designed to connect to your existing opener and recognize your car. Your garage door opens as you approach and closes once you’ve driven clear.",
    "The hardware is still in development. We haven’t confirmed which models will work yet.",
  ],
  status: "In development",
};

// How the module is meant to work, in order.
export const drive = {
  title: "Opens as you pull in. Closes as you drive away.",
  steps: [
    { title: "Turn onto your street.", text: "The module is designed to recognize your car as it gets close." },
    { title: "The door opens.", text: "It starts opening before you reach the driveway. No button, no app." },
    { title: "Park and head inside.", text: "Your hands stay on the wheel, the groceries or the kids." },
    { title: "Drive away. It closes.", text: "Once you’re clear of the door, it closes behind you." },
  ],
};

export const vision = {
  title: ["Did I close", "the garage?"],
  text: "Ever turned the car around to check? We want you to be able to see when your garage last closed, right on your phone.",
  principles: [
    { title: "Will MyLynkr work with my opener?", text: "We’re designing the module to work with existing openers. We’ll know more about specific makes and models after testing." },
    { title: "What comes after the garage?", text: "We’re exploring the same idea for door locks, household access and cameras. For now, our focus is the garage." },
    { title: "When can I get one?", text: "We haven’t announced a release date or price. You can sign up below for development news and future opportunities to try MyLynkr." },
  ],
};

export const signup = {
  title: ["Join the waitlist."],
  text: "We’ll email you about testing, early access and launch day.",
};

// Chat-only facts. Add anything the assistant should be able to answer here.
export const facts = [
  "MyLynkr is a developing connected-technology brand. Its first product focus is the garage. The product is in development and is not for sale yet.",
  "No price, release date, compatibility list or technical specifications have been announced.",
  "Descriptions of future capabilities do not guarantee that any product or feature will be released.",
  "Anyone can join the updates list with an email address in the signup form at the bottom of the homepage. Joining is not a purchase, reservation, investment, or promise of access.",
  "Subscribers can manage or stop emails at mylynkr.com/email-preferences.",
  "The updates list collects the email address the subscriber provides. MyLynkr does not sell subscriber email addresses. It does not currently ask subscribers for payment information, home addresses, or garage access credentials.",
  "Service providers are Supabase (signup storage), Resend (email delivery), Vercel (website hosting), and Vercel AI Gateway with AI model providers such as OpenAI (website chat). MyLynkr does not save chat conversations to its own database. The full draft policy is at mylynkr.com/privacy and the draft terms are at mylynkr.com/terms.",
  "News is published at mylynkr.com/news.",
  "Contact: hello@mylynkr.com.",
];
