import assert from "node:assert/strict";
import test from "node:test";
import { buildQrPayload, isDynamicDestinationValid } from "../../src/features/qr-codes/domain/qr-payload.ts";

test("URL payload trims whitespace", () => {
  assert.equal(buildQrPayload({ type: "url", value: "  https://qrflow.dev/demo  " }), "https://qrflow.dev/demo");
});

test("text payload keeps plain text while trimming its outer whitespace", () => {
  assert.equal(buildQrPayload({ type: "text", value: "  Hello QRFlow  " }), "Hello QRFlow");
});

test("email payload safely encodes subject and body", () => {
  assert.equal(
    buildQrPayload({ type: "email", value: "hello@qrflow.dev", secondary: "Launch & demo", tertiary: "See you at 10:00" }),
    "mailto:hello@qrflow.dev?subject=Launch%20%26%20demo&body=See%20you%20at%2010%3A00",
  );
});

test("Wi-Fi payload follows QR convention", () => {
  assert.equal(
    buildQrPayload({ type: "wifi", value: "QRFlow Guest", secondary: "secret123", wifiSecurity: "WPA" }),
    "WIFI:T:WPA;S:QRFlow Guest;P:secret123;;",
  );
});

test("Wi-Fi payload escapes QR reserved characters", () => {
  assert.equal(
    buildQrPayload({ type: "wifi", value: "QR;Flow", secondary: "pa:ss,word", wifiSecurity: "WPA" }),
    "WIFI:T:WPA;S:QR\\;Flow;P:pa\\:ss\\,word;;",
  );
});

test("WhatsApp payload strips formatting and encodes the message", () => {
  assert.equal(
    buildQrPayload({ type: "whatsapp", value: "+593 99 123 4567", secondary: "Hola QRFlow!" }),
    "https://wa.me/593991234567?text=Hola%20QRFlow!",
  );
});

test("WhatsApp payload rejects a value without digits", () => {
  assert.equal(buildQrPayload({ type: "whatsapp", value: "+ ( )", secondary: "Hello" }), "");
});

test("dynamic destinations accept only HTTP(S) URL QR codes", () => {
  assert.equal(isDynamicDestinationValid("url", "https://qrflow.dev"), true);
  assert.equal(isDynamicDestinationValid("url", "javascript:alert(1)"), false);
  assert.equal(isDynamicDestinationValid("text", "https://qrflow.dev"), false);
});
