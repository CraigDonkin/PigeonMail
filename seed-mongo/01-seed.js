// Mongo seed for the vendor API (App 3). Runs on a fresh volume, in the pigeonmail db.
// Fictional data only. Orders' trackingRef values match App 1 parcels on purpose.

db = db.getSiblingDB('pigeonmail');

db.vendors.deleteMany({});
db.orders.deleteMany({});

db.vendors.insertMany([
  { vendorId: 'AMZ', name: 'Amazonia',               apiKey: 'amz_live_a1b2c3d4e5', role: 'vendor', plan: 'enterprise', contactEmail: 'api@amazonia.test' },
  { vendorId: 'EBY', name: 'eBuy',                    apiKey: 'eby_live_f6g7h8i9j0', role: 'vendor', plan: 'standard',   contactEmail: 'dev@ebuy.test' },
  { vendorId: 'PGN', name: 'PigeonExpress Retail',    apiKey: 'pgn_live_k1l2m3n4o5', role: 'vendor', plan: 'standard',   contactEmail: 'it@pigeonexpress.test' },
  { vendorId: 'OPS', name: 'PigeonMail Operations',   apiKey: 'ops_admin_zz99x7',   role: 'admin',  plan: 'internal',   contactEmail: 'ops@pigeonmail.test' },
]);

function order(o) {
  return Object.assign({
    status: 'created',
    internalCost: null,
    marginPct: null,
    internalNotes: '',
    createdAt: new Date(),
  }, o);
}

db.orders.insertMany([
  order({ orderId: 'ORD-50001', vendorId: 'AMZ', trackingRef: 'AZ00KJIGCZ', recipientName: 'Carol Ibáñez', recipientAddress: '3 Finch Terrace, Manchester, M14 5RT', contents: 'Lithium battery pack (2-pack)', declaredValue: 48.50, internalCost: 12.10, marginPct: 0.75, internalNotes: 'DG: lithium, surface only' }),
  order({ orderId: 'ORD-50002', vendorId: 'AMZ', trackingRef: 'AZ00MTMSO3', recipientName: 'Dave Okoro',    recipientAddress: '221 Heron Road, Sheffield, S2 4PL', contents: 'Prescription reading glasses', declaredValue: 32.00, internalCost: 6.40, marginPct: 0.80, status: 'out-for-delivery' }),
  order({ orderId: 'ORD-50003', vendorId: 'AMZ', trackingRef: 'AZ00SO260P', recipientName: 'Alice Nguyen',  recipientAddress: '42 Kestrel Close, Leeds, LS6 2HT', contents: 'USB-C charger + cable', declaredValue: 24.99, internalCost: 3.10, marginPct: 0.88, status: 'delivered' }),
  order({ orderId: 'ORD-50010', vendorId: 'EBY', trackingRef: 'EB00QJ8705', recipientName: 'M. Delacroix',  recipientAddress: 'Flat 2, 7 Swift Court, Edinburgh, EH3 9QG', contents: 'Graded silver coin (sealed)', declaredValue: 1250.00, internalCost: 40.00, marginPct: 0.97, internalNotes: 'High value, insured, signature', status: 'held' }),
  order({ orderId: 'ORD-50011', vendorId: 'EBY', trackingRef: 'EB00WDLCCK', recipientName: 'Bob Marsden',   recipientAddress: '9 Sparrow Lane, Leeds, LS6 2JD', contents: 'Vintage console + 3 cartridges', declaredValue: 320.00, internalCost: 18.00, marginPct: 0.94 }),
  order({ orderId: 'ORD-50020', vendorId: 'PGN', trackingRef: 'PX00U4CT0O', recipientName: 'R. Patel',      recipientAddress: '66 Owl Drive, Nottingham, NG7 2RD', contents: 'Pharmacy items (temp controlled)', declaredValue: 70.00, internalCost: 15.00, marginPct: 0.78, internalNotes: 'Cold chain 2-8C' }),
  order({ orderId: 'ORD-50021', vendorId: 'PGN', trackingRef: 'PX00YKCRCW', recipientName: "S. O'Brien",    recipientAddress: '5 Raven Mews, Belfast, BT1 5GS', contents: 'Engagement ring (insured)', declaredValue: 4200.00, internalCost: 55.00, marginPct: 0.98, internalNotes: 'VIP customer, signature + photo', status: 'out-for-delivery' }),
]);

db.orders.createIndex({ orderId: 1 }, { unique: true });
print('seeded vendors: ' + db.vendors.countDocuments() + ', orders: ' + db.orders.countDocuments());
