import * as React from 'react'

import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from '@react-email/components'

import * as s from './theme'

interface ReauthenticationEmailProps {
  token: string
  siteName?: string
}

export const ReauthenticationEmail = ({
  token,
  siteName = 'France Student Hub',
}: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{token} is your verification code</Preview>
    <Body style={s.main}>
      <Container style={s.container}>
        <Text style={s.brand}>{siteName}</Text>
        <Heading style={s.h1}>Your verification code</Heading>
        <Text style={s.text}>Enter this code to confirm it's really you.</Text>
        <div style={s.codeBox}>
          <Text style={s.codeLabel}>Verification code</Text>
          <Text style={s.codeDigits}>{token}</Text>
        </div>
        <Hr style={s.hr} />
        <Text style={s.footer}>
          This code expires in 60 minutes. If you didn't request it, ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default ReauthenticationEmail
