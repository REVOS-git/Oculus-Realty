{
  const neutrals = {
    50: '#fafafa', 100: '#f2f2f2', 200: '#e2e2e2', 300: '#d1d1d1',
    400: '#bdbdbd', 500: '#a6a6a6', 600: '#888', 700: '#565656',
    800: '#353535', 900: '#222', 950: '#101010'
  };
  const display = ['Playfair Display', 'Georgia', 'serif'];
  const body = ['Montserrat', 'Arial', 'sans-serif'];

  tailwind.config = {
    theme: {
      extend: {
        colors: {
          slate: neutrals,
          sky: neutrals,
          cyan: neutrals,
          teal: neutrals,
          amber: neutrals,
          obsidian: { DEFAULT: '#000', card: '#111', border: '#383838', surface: '#1c1c1c' },
          ocean: { 950: '#000', 900: '#151515' },
          brand: { accent: '#097cab' }
        },
        fontFamily: { serif: display, sans: body, mono: body },
        fontWeight: { semibold: '700' }
      }
    }
  };
}
