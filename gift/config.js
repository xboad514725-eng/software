/* ============================================================
   EVERYTHING PERSONAL LIVES IN THIS ONE FILE.
   Change the values below, save, and the whole site changes.
   Nothing else needs to be touched.
   ============================================================ */

window.GIFT = {

  /* 1. WHO IT IS FOR --------------------------------------- */
  name: "Your Name",                       // shown big, in script
  eyebrow: "to the most beautiful person", // small line above the name
  birthday: "happy birthday, love",        // small line under the name

  /* 2. THE MESSAGE THAT ARRIVES FIRST ---------------------- */
  notification: {
    sender: "a little letter",   // name in the message header (leave "" to show the site address)
    time: "",                    // leave "" for their real time right now
    title: "you got a mail!",
    subtitle: "open me",
    prompt: "open me!"           // the line over the envelope
  },

  /* 3. YOUR SONG ------------------------------------------- */
  song: {
    src: "20-song.mp3",             // drop your mp3 next to this file and put its name here
    title: "our song",
    label: "for you"             // the little label on the cassette
  },

  /* 4. OPTIONAL VIDEO ------------------------------------- */
  video: {
    src: "",                     // e.g. "our-video.mp4". Leave "" to hide this part
    caption: "the little things."
  },

  /* 5. THE LETTER ----------------------------------------- */
  letter: {
    greeting: "To my favorite person,",
    body:
      "Happy birthday, my favorite person. I hope today is as good to you as you are to everyone around you. " +
      "Thank you for the laughs, the late talks, and for being the person I look for first in every room. " +
      "Here is to a year that is gentle with you, and to all the ordinary days we get to turn into memories. " +
      "I am glad it is you. Happy birthday, once again.",
    signature: "always yours"
  },

  /* 6. PHOTOS --------------------------------------------- */
  /* First two come out of the envelope, the rest fill the
     collage. Add or remove as many as you like. */
  photos: [
    "21-photo-1.jpg",
    "22-photo-2.jpg",
    "23-photo-3.jpg",
    "24-photo-4.jpg",
    "25-photo-5.jpg",
    "26-photo-6.jpg"
  ],
  collageTitle: "my fav pics\nof you",

  /* 7. OPTIONAL COLOURS ----------------------------------- */
  /* Delete the slashes to override any of them. */
  theme: {
    // bg: "#7d5869",
    // paper: "#f2e5c9",
    // ink: "#4a2b3a",
    // seal: "#7d1f34"
  }
};
