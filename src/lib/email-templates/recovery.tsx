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

interface RecoveryEmailProps {
  siteName: string;
  confirmationUrl: string;
  token?: string;
}

export const RecoveryEmail = ({ siteName, confirmationUrl, token }: RecoveryEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Reset your password for {siteName}</Preview>
    <Body style={s.main}>
      <Container style={s.container}>
        <Text style={s.brand}>{siteName}</Text>
        <Heading style={s.h1}>Reset your password</Heading>
        <Text style={s.text}>
          We received a request to reset your password. Choose a new one using the button below.
        </Text>
        <Button style={s.button} href={confirmationUrl}>
          Choose a new password
        </Button>
        {token ? (
          <>
            <Text style={{ ...s.text, margin: "24px 0 12px" }}>
              Prefer a code? Enter this on the reset page:
            </Text>
            <div style={s.codeBox}>
              <Text style={s.codeLabel}>Password reset code</Text>
              <Text style={s.codeDigits}>{token}</Text>
            </div>
          </>
        ) : null}
        <Hr style={s.hr} />
        <Text style={s.footer}>
          This link expires in 60 minutes. If you didn't request a password reset, ignore this email
          — your password will not change.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default RecoveryEmail;
