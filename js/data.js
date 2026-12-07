(function () {
  'use strict';

  var BUSINESS_INFO = {
    brandPrefix: 'RJ',
    brandSuffix: 'RTO Services',
    name: 'RJ  RTO Services',
    phoneRaw: '9425544244',
    phoneDisplay: '+91 94255 44244',
    phoneHref: 'tel:+919425544244',
    whatsappBase: 'https://wa.me/919425544244',
    addressLine1: 'Basheer Ahmed Complex, near CMD College',
    addressLine2: 'Bilaspur, Chhattisgarh 495001',
    fullAddress: 'Basheer Ahmed Complex, near CMD College, Bilaspur, Chhattisgarh',
    rtoCode: 'CG-10 Bilaspur',
    experienceYears: '20+ Years',
    customersServed: '25,000+',
    hoursShort: '11:00 AM – 8:00 PM',
    hours: 'Monday – Saturday, 11:00 AM – 8:00 PM',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Basheer+Ahmed+Complex+Bilaspur',
    mapsEmbedUrl:
      'https://maps.google.com/maps?q=Basheer+Ahmed+Complex+Bilaspur&t=&z=16&ie=UTF8&iwloc=&output=embed',
  };

  var TOP_SERVICES = [
    {
      id: 'learning-license',
      number: '01',
      title: 'Learning License (LL) & In-Office Photo/Signature Centre',
      shortTitle: 'Learning License Centre',
      category: 'licenses',
      categoryLabel: 'Driving License',
      summary:
        'Complete Learning License filing with our dedicated in-office Learning License Centre—applicant photography and digital signature capture are completed right at our desk.',
      audienceNote:
        'First-time drivers aged 18+ (16+ for gearless two-wheelers) · Photo & signature done in person',
      documents: [
        'Aadhaar Card (with active mobile number for OTP verification)',
        'Age Proof (10th Marksheet, PAN Card, or Birth Certificate)',
        'In-person visit for official photograph & signature capture at our LL Centre',
        'Blood Group report or self-declaration',
        'Form 1A Medical Certificate (if applicant is aged 40 or above)',
      ],
      firstTimerTip:
        'Because live photography and signature capture are required for your Learning License, the applicant must visit our office in person with their Aadhaar-linked mobile phone.',
    },
    {
      id: 'permanent-license',
      number: '02',
      title: 'Permanent Driving License (DL)',
      shortTitle: 'Permanent DL',
      category: 'licenses',
      categoryLabel: 'Driving License',
      summary:
        'Permanent Driving License documentation and driving track test slot booking for two-wheelers, private cars, and heavy transport vehicles after your 30-day LL window.',
      audienceNote: 'Two-Wheeler (MCWG / MCWOG), Four-Wheeler (LMV) & Transport (HMV)',
      documents: [
        'Valid Learning License (held for at least 30 days)',
        'Aadhaar Card and Address Proof',
        'Passport-size photographs (2 copies)',
        'Vehicle RC & valid Insurance (for the vehicle brought to the track test)',
      ],
      firstTimerTip:
        'Apply between 30 days and 180 days from your Learning License issue date so you do not have to renew your LL.',
    },
    {
      id: 'dl-renewal-duplicate',
      number: '03',
      title: 'DL Renewal, Address Update & Duplicate DL',
      shortTitle: 'DL Renewal & Duplicate',
      category: 'licenses',
      categoryLabel: 'Driving License',
      summary:
        'Smart card renewal for expired driving licenses, address or name updates, and replacement applications for lost or damaged licenses.',
      audienceNote: 'For existing license holders updating or replacing smart cards',
      documents: [
        'Original Driving License (or lost-document report copy for Duplicate DL)',
        'Aadhaar Card with updated address',
        'Passport-size photographs (2 copies)',
        'Form 1A Medical Certificate (required for applicants 40+ years)',
      ],
      firstTimerTip:
        'Renewing within one year of expiry avoids having to retake a fresh driving test.',
    },
    {
      id: 'new-vehicle-registration',
      number: '04',
      title: 'New Vehicle Registration (RC)',
      shortTitle: 'New Vehicle RC',
      category: 'ownership',
      categoryLabel: 'Vehicle & RC',
      summary:
        'CG-10 permanent vehicle registration filing and smart RC follow-up for newly bought scooters, motorcycles, cars, and commercial vehicles.',
      audienceNote: 'Private two-wheelers, four-wheelers, and commercial vehicles',
      documents: [
        'Dealer Sale Certificate (Form 21) & Roadworthiness Certificate (Form 22)',
        'Purchase Invoice & Temporary Registration (if issued)',
        'Valid Motor Insurance Policy & PUC Certificate',
        'Owner Aadhaar Card, PAN Card & Local Address Proof',
      ],
      firstTimerTip:
        'Verify owner name spelling and chassis number on the dealer invoice before permanent RC filing.',
    },
    {
      id: 'fancy-choice-number',
      number: '05',
      title: 'Fancy / Choice Registration Number Booking',
      shortTitle: 'Fancy / Choice Number',
      category: 'ownership',
      categoryLabel: 'Vehicle & RC',
      summary:
        'Guidance and reservation filing for VIP, fancy, or preferred CG-10 vehicle registration numbers for newly purchased two-wheelers, cars, and trucks.',
      audienceNote: 'Reserve your preferred number before permanent RC allotment',
      documents: [
        'Vehicle Purchase Invoice / Dealer Booking Receipt',
        'Owner Aadhaar Card, PAN Card & Mobile Number',
        'Preferred number options (2–3 choices in order of preference)',
      ],
      firstTimerTip:
        'Contact our office before the dealer generates your permanent RC so your preferred number can be booked in time.',
    },
    {
      id: 'rc-ownership-transfer',
      number: '06',
      title: 'Vehicle Ownership Transfer (RC Transfer)',
      shortTitle: 'RC Transfer',
      category: 'ownership',
      categoryLabel: 'Vehicle & RC',
      summary:
        'Complete legal ownership transfer paperwork when buying or selling a pre-owned two-wheeler, car, or truck in Bilaspur and across Chhattisgarh.',
      audienceNote: 'Second-hand vehicle buyers and sellers',
      documents: [
        'Original Registration Certificate (RC)',
        'Signed Form 29 & Form 30 (Seller and Buyer signatures)',
        'Valid Motor Insurance & active PUC Certificate',
        'Seller & Buyer Aadhaar Card, PAN Card and Passport Photos',
        'Chassis number pencil imprint (verified at office)',
      ],
      firstTimerTip:
        'Transfer RC ownership promptly after purchase so traffic challans and insurance responsibility move to the new owner.',
    },
    {
      id: 'hypothecation-removal',
      number: '07',
      title: 'Hypothecation Removal (HP Cancellation)',
      shortTitle: 'HP Removal',
      category: 'ownership',
      categoryLabel: 'Vehicle & RC',
      summary:
        'Remove the bank or finance company endorsement from your Registration Certificate once your vehicle loan is closed.',
      audienceNote: 'Necessary after completing loan payments or before reselling a vehicle',
      documents: [
        'Original Registration Certificate (RC)',
        'Bank / Financier Loan Closure NOC (valid within 90 days)',
        'Two signed copies of Form 35 from the finance company',
        'Valid Vehicle Insurance, PUC Certificate & Owner Aadhaar Card',
      ],
      firstTimerTip:
        'Most bank NOCs expire after 90 days—bring your loan closure kit to our office soon after receiving it.',
    },
    {
      id: 'noc-interstate-reregistration',
      number: '08',
      title: 'NOC & Interstate Re-Registration',
      shortTitle: 'NOC & Re-Registration',
      category: 'ownership',
      categoryLabel: 'Vehicle & RC',
      summary:
        'No Objection Certificate (NOC) issuance when relocating your vehicle outside Chhattisgarh, and re-registration of out-of-state vehicles in Bilaspur.',
      audienceNote: 'Job transfers, relocations, and interstate vehicle buyers',
      documents: [
        'Original RC, Valid Insurance & PUC Certificate',
        'Form 28 (3 copies) with chassis pencil imprint',
        'NCRB / Police verification clearance (assisted at our office)',
        'Owner ID, Bilaspur Local Address Proof & Bank NOC (if financed)',
      ],
      firstTimerTip:
        'Check and clear any pending traffic e-challans first so NOC clearance moves smoothly.',
    },
    {
      id: 'commercial-truck-services',
      number: '09',
      title: 'Truck Services, Commercial Permits & Fitness',
      shortTitle: 'Truck & Permit Services',
      category: 'commercial',
      categoryLabel: 'Trucks & Commercial',
      summary:
        'Complete RTO work for trucks and goods vehicles: National & State Permits, Fitness Certificate renewals, quarterly road tax filing, and heavy transport compliance.',
      audienceNote: 'Trucks, tippers, trailers, pickups, buses, and fleet operators',
      documents: [
        'Commercial RC, Valid Insurance & Pollution (PUC) Certificate',
        'Previous Permit & Fitness Certificate (for renewals)',
        'Up-to-date Road Tax receipt & Speed Governor certificate',
        'Owner Aadhaar, PAN Card & Driver Commercial Badge details',
      ],
      firstTimerTip:
        'Bring truck fitness and permit files 15 days before expiry to avoid daily late fees and roadside holds.',
    },
    {
      id: 'radium-speed-governor',
      number: '10',
      title: 'Truck Radium Tape & Speed Governor Services',
      shortTitle: 'Radium & Speed Governor',
      category: 'commercial',
      categoryLabel: 'Trucks & Commercial',
      summary:
        'RTO-compliant reflective radium tape (AIS-090 conspicuity markings) and approved Speed Governor fitting/certification guidance required for truck fitness passing.',
      audienceNote: 'Mandatory safety & compliance for commercial trucks and transport vehicles',
      documents: [
        'Commercial Vehicle RC Copy & Vehicle Registration Number',
        'Valid Motor Insurance & Previous Fitness Certificate (if renewing)',
        'Owner Aadhaar Card and active mobile number for certification entry',
      ],
      firstTimerTip:
        'Both reflective radium markings and an approved Speed Governor certificate are checked directly during commercial vehicle fitness inspections.',
    },
    {
      id: 'duplicate-rc-insurance-hsrp',
      number: '11',
      title: 'Duplicate RC, Address Change, Insurance & HSRP',
      shortTitle: 'Duplicate RC & Insurance',
      category: 'ownership',
      categoryLabel: 'Vehicle & RC',
      summary:
        'Replacement smart RC for lost or torn certificates, residential address updates on RC, vehicle insurance renewal coordination, and HSRP number plate guidance.',
      audienceNote: 'Everyday compliance services for private and commercial owners',
      documents: [
        'Police lost report (for lost RC) or damaged original RC',
        'Form 26 (Duplicate RC) or Form 33 (Address Change)',
        'Valid Motor Insurance & PUC Certificate',
        'Owner Aadhaar Card and current address proof',
      ],
      firstTimerTip:
        'Active motor insurance is required before most RC update, duplicate, or transfer applications are accepted.',
    },
    {
      id: 'rc-deregistration-echallan',
      number: '12',
      title: 'RC Deregistration & E-Challan Clearance Guidance',
      shortTitle: 'RC Deregistration & Challan',
      category: 'ownership',
      categoryLabel: 'Vehicle & RC',
      summary:
        'Official RC cancellation/deregistration for old or scrapped vehicles, plus clear guidance to check and clear pending traffic e-challans before RC transfer or NOC.',
      audienceNote: 'Essential for closing old vehicle records and resolving pending challans',
      documents: [
        'Original Registration Certificate (RC) & Chassis Plate Cutout (for deregistration)',
        'Vehicle Registration Number & Owner Aadhaar Card',
        'Scrap Certificate / Affidavit (if deregistering an end-of-life vehicle)',
        'Existing E-Challan details or registered mobile number',
      ],
      firstTimerTip:
        'Clearing pending e-challans in advance prevents blocks during RC transfer, fitness renewal, or NOC approval.',
    },
  ];

  var FAQS = [
    {
      id: 'faq-1',
      question: 'Do I need to come in person for a Learning License?',
      answer:
        'Yes. For a Learning License, official applicant photography and signature capture are mandatory. Both are done right at our Learning License Centre inside our Basheer Ahmed Complex office, so bring your original Aadhaar Card and Aadhaar-linked mobile phone.',
    },
    {
      id: 'faq-2',
      question: 'What are your office timings in Bilaspur?',
      answer:
        'Our office is open Monday to Saturday from 11:00 AM to 8:00 PM at Basheer Ahmed Complex, near CMD College, Bilaspur, Chhattisgarh.',
    },
    {
      id: 'faq-3',
      question: 'Do you handle commercial trucks, radium reflective tape, and speed governors?',
      answer:
        'Yes. We provide dedicated services for trucks and commercial transport vehicles including National & State Permits, Fitness Certificate renewals, road tax filings, RTO-compliant reflective radium tape, and approved Speed Governor services.',
    },
    {
      id: 'faq-4',
      question: 'How soon after a Learning License can I apply for a Permanent License?',
      answer:
        'You can apply for your Permanent Driving License after completing 30 days from your Learning License issue date, and before 180 days (6 months) expire.',
    },
    {
      id: 'faq-5',
      question:
        'What if I am visiting an RTO office for the first time and do not know the form numbers?',
      answer:
        'You do not need to prepare any forms beforehand. Simply bring the basic ID and vehicle documents shown in our checklist, and our desk will verify and complete the correct forms for you.',
    },
    {
      id: 'faq-6',
      question: 'Can I confirm my required documents before coming to the office?',
      answer:
        'Yes. Use the appointment/inquiry form on this page or call/WhatsApp +91 94255 44244 between 11:00 AM and 8:00 PM so you carry the exact papers on your first visit.',
    },
  ];

  window.RTO_DATA = {
    BUSINESS_INFO: BUSINESS_INFO,
    TOP_SERVICES: TOP_SERVICES,
    FAQS: FAQS,
  };
})();
