# HMS Medico bills one consultation when the invoice lists two

**Page URL** <https://hms-medico-77w5.vercel.app/>

**Browser** ChatGPT in-app browser

**Test environment** Student Workspace (Admin), 20 December 2026

## Steps to reproduce

1. Open **Billing** and select **Create invoice**.
2. In the **Patient** field, search for and select the synthetic patient **QATest Orchidvexa**.
3. Select **Add another item** so the invoice has two lines.
4. On the first line, enter **QA Billvexa Consultation** as the description, **2** as the quantity and **125** as the unit price.
5. On the second line, enter **QA Billvexa Laboratory** as the description, **1** as the quantity and **50** as the unit price.
6. Enter **15** in **Tax amount** and **10** in **Discount amount**. Select **Save changes**.
7. Filter Billing by the same patient, select **Apply filters** and choose **View** on the saved invoice.

## Expected result

Two consultations at ₹125 each should give a first line amount of **₹250**. The ₹50 laboratory charge brings the subtotal to ₹300. Adding ₹15 tax and subtracting ₹10 discount gives a total of **₹305**.

## Actual result

Invoice `ef3e14fe` showed quantity 2 and unit price ₹125, but the first line amount was **₹125**. The laboratory charge was ₹50. The subtotal was ₹175, and the total was **₹180**.

**Reproducible after refresh** — Yes. Reopening the invoice showed the same amounts.

## Impact

The saved invoice understated both the total and the unpaid balance by ₹125.
