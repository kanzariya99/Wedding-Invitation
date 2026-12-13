window.tailwind = window.tailwind || {};
tailwind.config = {
    theme: {
      extend: {
        colors: {
          emerald: {
            950: '#873744',
            900: '#843843',
            800: '#A84B57',
            700: '#CA7079',
            600: '#E59AA0'
          },
          gold: {
            50:  '#FFF5F4',
            100: '#FFE8E6',
            200: '#F7CDCA',
            300: '#EBA5A2',
            400: '#D97D7D',
            500: '#BD555E',
            600: '#923943'
          },
          blush: '#F2C7C8',
          cream: '#FFFCFB'
        },
        fontFamily: {
          serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
          script: ['"Great Vibes"', 'cursive'],
          sans: ['Jost', 'system-ui', 'sans-serif']
        }
      }
    }
  };
