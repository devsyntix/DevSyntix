// Gravitas Deterministic Validator: Contact Form Flow & Email Routing to info@devsyntix.com
import assert from "node:assert";

async function runTests() {
  console.log("=== Gravitas Contact Flow Verification ===");

  const LIVE_URL = "https://devsyntix.com/api/contact";

  // Test 1: Payload validation - Missing required fields
  console.log("\n[Test 1] Testing payload validation (missing message)...");
  const invalidRes = await fetch(LIVE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Gravitas Verifier",
      email: "test@devsyntix.com",
      phone: "9876543210",
      // message is missing
    }),
  });
  assert.strictEqual(invalidRes.status, 400, "Expected 400 status for missing required fields");
  const invalidData = await invalidRes.json();
  assert.ok(invalidData.error, "Expected error message in response");
  console.log("PASS: 400 Bad Request correctly returned when message is missing");

  // Test 2: Payload validation - Invalid phone number length
  console.log("\n[Test 2] Testing phone number validation (invalid 5 digits)...");
  const invalidPhoneRes = await fetch(LIVE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Gravitas Verifier",
      email: "test@devsyntix.com",
      phone: "12345",
      message: "Testing validation",
    }),
  });
  assert.strictEqual(invalidPhoneRes.status, 400, "Expected 400 status for invalid phone");
  const invalidPhoneData = await invalidPhoneRes.json();
  assert.ok(invalidPhoneData.error.includes("10 numeric digits"), "Expected 10 digits validation message");
  console.log("PASS: 400 Bad Request correctly returned for non-10 digit phone");

  // Test 3: Successful submission and delivery to info@devsyntix.com
  console.log("\n[Test 3] Testing successful form submission to info@devsyntix.com...");
  const validPayload = {
    fullName: "Gravitas Verification Suite",
    email: "verification@devsyntix.com",
    phone: "9178789231",
    company: "DevSyntix Audit",
    message: "Automated Gravitas end-to-end verification of submit button email delivery to info@devsyntix.com",
  };

  const validRes = await fetch(LIVE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(validPayload),
  });

  assert.strictEqual(validRes.status, 200, `Expected 200 OK, got ${validRes.status}`);
  const validData = await validRes.json();
  console.log("Server response:", validData);

  assert.strictEqual(validData.success, true, "Expected success: true");
  assert.ok(validData.id, "Expected Resend email ID in response");
  assert.strictEqual(
    validData.deliveredTo.toLowerCase(),
    "info@devsyntix.com",
    `Expected deliveredTo to be info@devsyntix.com, got ${validData.deliveredTo}`
  );
  console.log(`PASS: Email accepted by delivery provider with ID ${validData.id} -> DeliveredTo: ${validData.deliveredTo}`);

  console.log("\n=== ALL GRAVITAS VERIFICATION TESTS PASSED ===");
}

runTests().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
