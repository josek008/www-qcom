export const displayBrand = 'Quantum Com™';
export const phoneLabel = '+1 786 395 3628';

const address = {
  '@type': 'PostalAddress',
  streetAddress: '3250 NE 1st Ave Unit 305',
  addressLocality: 'Miami',
  addressRegion: 'FL',
  postalCode: '33137',
  addressCountry: 'US',
};

export const cityLine = `${address.addressLocality}, ${address.addressRegion} ${address.postalCode}, United States`;

export const company = {
  name: 'Quantum Com LLC',
  email: 'contact@quantumcom.tech',
  telephone: phoneLabel.replaceAll(' ', ''),
  address,
};
