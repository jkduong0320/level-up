/*
  Level UP! asset config
  ----------------------
  Put your own images in the /images folder and list them here.
  Anything left empty falls back to the built-in placeholders, so the
  app always works.

  photos   Each key is a scene used in the feed, thumbnails, mission
           photos, and memories. List 1 to 4 images per scene. The first
           is used for big photos; the rest fill the smaller thumbnails.
  avatars  Pixel characters exported from Figma (PNG, any square size).
           Works for any username in the app, not just the ones below.
  logo     Optional. The built-in logo is a vector redraw of yours.
*/
window.LEVELUP_CONFIG = {
  logo: '',                 // e.g. 'images/logo.png'

  photos: {
    hike:   [],             // e.g. ['images/hike.jpg', 'images/hike-2.jpg']
    coffee: [],
    thrift: [],
    grass:  [],
    park:   [],
    food:   [],
    game:   []
  },

  avatars: {
    jaden_d: '',            // e.g. 'images/avatars/jaden_d.png'
    max_s:   '',
    mich_l:  '',
    sara_r:  '',
    tyler_k: '',
    alex_a:  '',
    isaac_c: ''
  },

  about: {
    designer:  'Jaden Duong',
    caseStudy: 'https://jadenduong.design/levelup'
  }
};
