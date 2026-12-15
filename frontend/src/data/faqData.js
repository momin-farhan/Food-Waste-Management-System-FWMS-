export const FAQ_ITEMS = [
  {
    question: 'What types of surplus food can be donated?',
    answer:
      'We accept freshly cooked meals, packaged dry rations, rice and grains, breads, whole fruits, vegetables, and untouched catering surpluses that have not passed their safe consumption window.',
  },
  {
    question: 'How is food safety and expiry verified?',
    answer:
      'Every donation requires a future expiry date and time. Both our web form and the underlying MySQL database trigger automatically reject expired food submissions so only safe-to-consume food enters the pickup queue.',
  },
  {
    question: 'How soon after submitting a donation is it picked up?',
    answer:
      'Once submitted, your donation enters Pending status immediately. Our operations coordinator assigns an available volunteer for pickup based on location and expiry urgency.',
  },
  {
    question: 'Do I need an account to donate food?',
    answer:
      'No account or login is required. Simply complete the public Donate Food form with your contact number, pickup address, food details, and expiry window.',
  },
  {
    question: 'Is my phone number or address made public?',
    answer:
      'Never. Donor phone numbers and pickup addresses are strictly private and visible only to the authenticated operations administrator for coordinating pickups. Public pages display only aggregated impact totals.',
  },
  {
    question: 'How can our NGO or community kitchen partner with NourishBridge?',
    answer:
      'Reach out through our Contact Us page with your organization name, service location, and capacity details. Verified NGOs are added to our distribution network by the coordinator.',
  },
  {
    question: 'What do volunteers do?',
    answer:
      'Volunteers pick up verified surplus food from donors and deliver it safely to assigned partner NGOs before the expiry window closes.',
  },
];
