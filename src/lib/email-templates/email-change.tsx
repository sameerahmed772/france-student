import * as React from "react";

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "@react-email/components";

import * as s from "./theme";

interface EmailChangeEmailProps {
  siteName: string;
  oldEmail: string;
  email: string;
  newEmail: string;
  confirmationUrl: string;
  token?: string;
}

export const EmailChangeEmail = ({
  siteName,
  oldEmail,
  newEmail,
  confirmationUrl,
  token,
}: EmailChangeEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm your new email for {siteName}</Preview>
    <Body style={s.main}>
      <Container style={s.container}>
        <Text style={s.brand}>{siteName}</Text>
        <Heading style={s.h1}>Confirm your new email</Heading>
        <Text style={s.text}>
          You asked to change your account email from <strong>{oldEmail}</strong> to{" "}
          <strong>{newEmail}</strong>. Confirm the change below.
        </Text>
        <Button style={s.button} href={confirmationUrl}>
          Confirm email change
        </Button>
        {token ? (
          <>
            <Text style={{ ...s.text, margin: "24px 0 12px" }}>Or enter this code:</Text>
            <div style={s.codeBox}>
              <Text style={s.codeLabel}>Confirmation code</Text>
              <Text style={s.codeDigits}>{token}</Text>
            </div>
          </>
        ) : null}
        <Hr style={s.hr} />
        <Text style={s.footer}>
          If you didn't request this change, ignore this email and your address stays the same.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default EmailChangeEmail;
