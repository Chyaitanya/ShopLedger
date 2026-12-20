# HMS Medico functional test log

**20 December 2026 · Student Workspace (Admin) · 10 checks · 5 PASS · 5 FAIL**

I tested the [Medico web app](https://hms-medico-77w5.vercel.app/) through its visible forms in the in-app browser. I used synthetic records and checked saved results through the directory, appointment list, patient chart and invoice details. The workspace opened directly without a login prompt.

## Pages and forms

| Page | Form | Controls used |
| --- | --- | --- |
| [Patients](https://hms-medico-77w5.vercel.app/#patients) | Add patient | Name, email, phone, date of birth, gender, allergies, city and patient chart |
| [Care team](https://hms-medico-77w5.vercel.app/#doctors) | Add team member | Contact details, staff type, department, specialization, consultation fee and years of experience |
| [Appointments](https://hms-medico-77w5.vercel.app/#appointments) | Book appointment | Patient, doctor, visit date, start and end times, reason and patient filter |
| [Billing](https://hms-medico-77w5.vercel.app/#billing) | Create invoice | Patient, description, quantity, unit price, tax amount, discount amount, item controls and invoice details |

The menu also listed Overview, Medical records, Laboratory, Pharmacy, Notifications and Service status.

## Results

Each result compares the observed behavior with the expected behavior below. For a combined check, both fields had to pass. Tests 2 and 5 assume that the app should reject a three-digit phone number and a new scheduled visit in the past. Confirm those rules with the challenge organizer if short extensions or historical bookings are supported.

| # | Test | Expected | Observed | Result |
| --- | --- | --- | --- | --- |
| 1 | Leave Add patient empty and select Save changes | Block submission and identify required fields | The form stayed open, focused First name and flagged first name, last name, phone, date of birth and gender. | PASS |
| 2 | Enter `abc@` and `123` with other required fields complete | Reject both invalid contact values | The email error blocked the first save. After correcting only the email, the app saved phone `123` for QATest Checkvexa. The directory still showed `123` after refresh. | FAIL |
| 3 | Enter a birth date of 15 Jan 2027 | Block a future date of birth | QATest Datevexa saved. The directory still showed 15 Jan 2027 after refresh. | FAIL |
| 4 | Enter a consultation fee of `-500` and `-3` years of experience | Reject both values | Each field showed “Value must be greater than or equal to 0.” The form stayed open. | PASS |
| 5 | Book 18 Dec 2026, 10:00–11:00, two days before the run | Reject a new scheduled visit in the past | The visit was still listed as scheduled after refresh. | FAIL |
| 6 | Book 22 Dec 2026, 14:00–13:00 | Require the end time to follow the start time | The appointment list still showed 14:00–13:00 as scheduled after refresh. The form offered one visit date and no end date. | FAIL |
| 7 | Book 23 Dec 2026, 10:00–10:30, then submit the same patient, doctor, date, times and reason once more | Accept the first booking and reject the duplicate | The second attempt showed “Doctor already has an appointment in this slot”. Only one matching row remained after refresh. | PASS |
| 8 | Save two items, 2 × ₹125 and 1 × ₹50, with ₹15 tax and ₹10 discount | Subtotal ₹300, total and unpaid balance ₹305 | Invoice `ef3e14fe` showed subtotal ₹175, total ₹180 and balance ₹180. The figures persisted after refresh. | FAIL |
| 9 | Draft First (1 × ₹20), Middle (2 × ₹30) and Last (3 × ₹40). Remove Middle, then choose Cancel and Discard changes | Preserve First and Last and create no invoice | First and Last kept their values. Reopening showed one blank line at quantity 1. The patient's invoice count remained one after refresh. | PASS |
| 10 | Save QATest Orchidvexa, reload Patients and reopen the chart | Preserve all entered details | Name, email, phone, date of birth, gender, city and allergies matched the original entries. The chart displayed Testville and Synthetic Allergy. | PASS |

## How to verify the invoice discrepancy

1. In Billing, select **QATest Orchidvexa** in the Patient filter and choose **Apply filters**.
2. Choose **View** on invoice `ef3e14fe`. Compare the saved quantities and unit prices with the individual amounts below.
3. Refresh and reapply the patient filter if it clears. The saved invoice can be checked without creating a second invoice.

| Charge | Expected | Saved |
| --- | ---: | ---: |
| QA Billvexa Consultation, quantity 2 at ₹125 | ₹250 | ₹125 |
| QA Billvexa Laboratory, quantity 1 at ₹50 | ₹50 | ₹50 |
| Subtotal | ₹300 | ₹175 |
| Tax | +₹15 | +₹15 |
| Discount | −₹10 | −₹10 |
| **Total and unpaid balance** | **₹305** | **₹180** |

The first line retained quantity 2 and unit price ₹125, but its amount covered only one unit. The ₹125 difference accounts for the entire shortfall. The UI confirms the saved values. It does not establish where the calculation runs.

## Synthetic records left in the workspace

- Three patients — QATest Checkvexa, QATest Datevexa and QATest Orchidvexa.
- One doctor — QATest Staffvexa, saved after correcting the fee to ₹125 and experience to 3 years.
- Three scheduled visits — 18, 22 and 23 Dec 2026 for QATest Orchidvexa with QATest Staffvexa. Filter Appointments by this patient to review tests 5–7.
- One unpaid invoice — `ef3e14fe` for QATest Orchidvexa. No payment was recorded. The separate draft was discarded.

No pre-existing records were edited or deleted.
