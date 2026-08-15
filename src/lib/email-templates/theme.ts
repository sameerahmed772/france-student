/** Shared inline styles for transactional emails (navy + warm off-white brand). */
export const navy = "#141f45";
export const indigo = "#3b4fb0";
export const cream = "#faf7f2";

export const main = {
  backgroundColor: "#ffffff",
  fontFamily: "Georgia, 'Times New Roman', serif",
  margin: "0",
  padding: "24px 0",
};

export const container = {
  backgroundColor: cream,
  border: `1px solid #e6e0d6`,
  borderRadius: "14px",
  padding: "32px 28px",
  maxWidth: "560px",
  margin: "0 auto",
};

export const brand = {
  fontSize: "13px",
  letterSpacing: "1.4px",
  textTransform: "uppercase" as const,
  color: indigo,
  fontFamily: "Arial, Helvetica, sans-serif",
  margin: "0 0 18px",
  fontWeight: "bold" as const,
};

export const h1 = {
  fontSize: "24px",
  fontWeight: "bold" as const,
  color: navy,
  margin: "0 0 18px",
  lineHeight: "1.25",
};

export const text = {
  fontSize: "15px",
  color: "#40465c",
  lineHeight: "1.6",
  fontFamily: "Arial, Helvetica, sans-serif",
  margin: "0 0 20px",
};

export const link = { color: indigo, textDecoration: "underline" };

export const button = {
  backgroundColor: navy,
  color: "#ffffff",
  fontSize: "15px",
  fontFamily: "Arial, Helvetica, sans-serif",
  fontWeight: "bold" as const,
  borderRadius: "10px",
  padding: "13px 24px",
  textDecoration: "none",
  display: "inline-block",
};

export const codeBox = {
  backgroundColor: "#ffffff",
  border: `2px solid ${navy}`,
  borderRadius: "12px",
  padding: "18px 12px",
  textAlign: "center" as const,
  margin: "0 0 20px",
};

export const codeDigits = {
  fontSize: "34px",
  letterSpacing: "10px",
  fontWeight: "bold" as const,
  color: navy,
  fontFamily: "'Courier New', Courier, monospace",
  margin: "0",
};

export const codeLabel = {
  fontSize: "12px",
  letterSpacing: "1px",
  textTransform: "uppercase" as const,
  color: "#7a8095",
  fontFamily: "Arial, Helvetica, sans-serif",
  margin: "0 0 8px",
};

export const footer = {
  fontSize: "12px",
  color: "#8b8f9e",
  fontFamily: "Arial, Helvetica, sans-serif",
  lineHeight: "1.6",
  margin: "28px 0 0",
};

export const hr = { borderColor: "#e6e0d6", margin: "26px 0" };
