-- Fictional seed data.

INSERT INTO users (username, email, password_hash, role, full_name) VALUES
  ('alice', 'alice@example.com', '8d6e34f987851aa599257d3831a1af040886842f', 'customer', 'Alice Nguyen'),
  ('bob',   'bob@example.com',   'f3bbbd66a63d4bf1747940578ec3d0103530e21d', 'customer', 'Bob Marsden'),
  ('carol', 'carol@example.com', '70ccd9007338d6d81dd3b6271621b9cf9a97ea00', 'customer', 'Carol Ibáñez'),
  ('dave',  'dave@example.com',  '5cec175b165e3d5e62c9e13ce848ef6feac81bff', 'customer', 'Dave Okoro');

INSERT INTO parcels
  (tracking_ref, vendor, sender_name, sender_address, recipient_name, recipient_address, recipient_email, contents, weight_kg, declared_value, status, label_file, created_at) VALUES
  ('PX00JIK80E','PigeonExpress','Thornbury Wines Ltd','14 Barrel Row, Bristol, BS1 4QA','Alice Nguyen','42 Kestrel Close, Leeds, LS6 2HT','alice@example.com','12x bottles of Rioja', 9.80, 140.00,'Delivered','label-PX00JIK80E.pdf','2025-01-14T09:12:00Z'),
  ('PX00KI62OJ','PigeonExpress','GadgetWorld','Unit 7 Tech Park, Reading, RG1 2AA','Bob Marsden','9 Sparrow Lane, Leeds, LS6 2JD','bob@example.com','Wireless headphones (open box)', 0.60, 199.99,'In transit','label-PX00KI62OJ.pdf','2025-02-02T14:40:00Z'),
  ('AZ00KJIGCZ','Amazonia','Amazonia Fulfilment EU','Logistics Way, Dunstable, LU5 5XX','Carol Ibáñez','3 Finch Terrace, Manchester, M14 5RT','carol@example.com','Lithium battery pack (2-pack)', 1.20, 48.50,'In transit','label-AZ00KJIGCZ.pdf','2025-02-03T08:05:00Z'),
  ('AZ00MTMSO3','Amazonia','Amazonia Fulfilment EU','Logistics Way, Dunstable, LU5 5XX','Dave Okoro','221 Heron Road, Sheffield, S2 4PL','dave@example.com','Prescription reading glasses', 0.15, 32.00,'Out for delivery','label-AZ00MTMSO3.pdf','2025-03-19T16:22:00Z'),
  ('PX00OTFW0K','PigeonExpress','Fernwood Garden Centre','Nursery Rd, Taunton, TA1 1AA','Priya Shah','18 Magpie Way, Bristol, BS7 8QL','priya@example.com','Bare-root roses x6', 3.40, 55.00,'Delivered','label-PX00OTFW0K.pdf','2025-04-27T11:00:00Z'),
  ('EB00QJ8705','eBuy','SilverVault Collectibles','PO Box 88, Hatton Garden, London, EC1N 8AA','M. Delacroix','Flat 2, 7 Swift Court, Edinburgh, EH3 9QG','mdx@example.com','Graded silver coin (sealed)', 0.08, 1250.00,'Held at depot','label-EB00QJ8705.pdf','2025-05-30T19:45:00Z'),
  ('AZ00SO260P','Amazonia','Amazonia Fulfilment EU','Logistics Way, Dunstable, LU5 5XX','Alice Nguyen','42 Kestrel Close, Leeds, LS6 2HT','alice@example.com','USB-C charger + cable', 0.30, 24.99,'Delivered','label-AZ00SO260P.pdf','2025-07-11T07:30:00Z'),
  ('PX00U4CT0O','PigeonExpress','Northgate Pharmacy','1 Market St, York, YO1 8AA','R. Patel','66 Owl Drive, Nottingham, NG7 2RD','rpatel@example.com','Pharmacy items (temperature controlled)', 1.10, 70.00,'In transit','label-PX00U4CT0O.pdf','2025-08-08T13:15:00Z'),
  ('EB00WDLCCK','eBuy','RetroGames Attic','22 Pixel Row, Cardiff, CF10 1AA','Bob Marsden','9 Sparrow Lane, Leeds, LS6 2JD','bob@example.com','Vintage console + 3 cartridges', 2.00, 320.00,'In transit','label-EB00WDLCCK.pdf','2025-09-21T10:05:00Z'),
  ('PX00YKCRCW','PigeonExpress','Harbourside Jewellers','Quay St, Plymouth, PL1 1AA','S. O''Brien','5 Raven Mews, Belfast, BT1 5GS','sob@example.com','Engagement ring (insured)', 0.05, 4200.00,'Out for delivery','label-PX00YKCRCW.pdf','2025-11-02T22:50:00Z');

-- A couple of tracking events per parcel (a representative sample).
INSERT INTO tracking_events (parcel_id, status, location, note, event_time)
SELECT p.id, e.status, e.location, e.note, e.event_time
FROM parcels p
JOIN LATERAL (VALUES
  ('Label created','Origin depot','Shipment registered', p.created_at),
  ('In transit','Regional hub', NULL, p.created_at + interval '1 day'),
  ('Out for delivery','Local depot', NULL, p.created_at + interval '2 day')
) AS e(status, location, note, event_time) ON TRUE;

-- Public contact submissions (benign seed data).
INSERT INTO feedback (name, email, tracking_ref, kind, subject, message, created_at) VALUES
  ('Priya Shah','priya@example.com','PX00OTFW0K','delay','Roses still not delivered',
   'Hi, my order was due Tuesday and the tracker still says delivered but I never got it. Please advise.', now() - interval '3 day'),
  ('Marcus Bell','partnerships@grabdeals.test',NULL,'other','Partnership opportunity',
   'Great service! We run a regional e-commerce store and would love to talk about shipping volumes. Looking forward to working together.', now() - interval '1 day');
