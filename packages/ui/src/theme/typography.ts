export const fontFamilies = {
  heading: 'Baloo2-Bold',
  headingRegular: 'Baloo2-Regular',
  body: 'Nunito-Regular',
  bodyBold: 'Nunito-Bold',
};

export const fontSizes = {
  h1: 32,
  h2: 24,
  h3: 20,
  body: 16,
  caption: 14,
};

export const typography = {
  h1: { fontFamily: fontFamilies.heading, fontSize: fontSizes.h1, fontWeight: 'bold' as const },
  h2: { fontFamily: fontFamilies.heading, fontSize: fontSizes.h2, fontWeight: 'bold' as const },
  h3: { fontFamily: fontFamilies.heading, fontSize: fontSizes.h3, fontWeight: '600' as const },
  body: { fontFamily: fontFamilies.body, fontSize: fontSizes.body },
  caption: { fontFamily: fontFamilies.body, fontSize: fontSizes.caption },
};
