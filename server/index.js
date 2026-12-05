const { fetchHeaders } = require("./utils/httpClient");
const { analyzeSecurityHeaders } = require("./utils/securityHeaders");
const { z } = require("zod");
const express = require("express");
const cors = require("cors");
const app = express();
app.use(express.json());
app.use(cors({
  origin: "http://localhost:5173",
}));
const PORT = 3000;
const analyzeRequestSchema = z.object({
  url: z
    .string()
    .trim()
    .url()
    .refine((value) => {
      const parsedUrl = new URL(value);

      return (
        parsedUrl.protocol === "http:" ||
        parsedUrl.protocol === "https:"
      );
    }, {
      message: "Only HTTP and HTTPS URLs are allowed.",
    }),
});

app.post("/api/analyze", async (req, res) => {
  const result = analyzeRequestSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      status: "error",
      message: "Invalid URL",
      errors: result.error.issues,
    });
  }

  try {
    const { headers, statusCode, finalUrl, redirects } =
      await fetchHeaders(result.data.url);

const analysis = analyzeSecurityHeaders(
  headers,
  new URL(finalUrl).protocol
);

    const presentCount = analysis.filter(
      (item) => item.status === "present"
    ).length;

    const missingCount = analysis.filter(
      (item) => item.status === "missing"
    ).length;

    const weakCount = analysis.filter(
      (item) => item.status === "weak"
    ).length;
    const notApplicableCount = analysis.filter(
  (item) => item.status === "not_applicable"
).length;

    return res.status(200).json({
      status: "success",
      message: "Security headers analyzed successfully.",
      target: {
        url: result.data.url,
        finalUrl,
        httpStatusCode: statusCode,
        redirects,
      },
      summary: {
        total: analysis.length,
        present: presentCount,
        missing: missingCount,
        weak: weakCount,
        notApplicable: notApplicableCount,
      },
      headers: analysis,
    });
   } catch (error) {
    console.error("Analysis error:", error.message);

    if (error.message === "Request timed out.") {
      return res.status(504).json({
        status: "error",
        message: "The target server took too long to respond.",
      });
    }

    if (
      error.message.includes("not allowed") ||
      error.message.includes("Local addresses") ||
      error.message.includes("could not be resolved") ||
      error.message.includes("Too many redirects")
    ) {
      return res.status(400).json({
        status: "error",
        message: error.message,
      });
    }

    return res.status(502).json({
      status: "error",
      message: "Unable to retrieve headers from the target server.",
    });
  }
});


app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "API is working!",
  });
});

app.get("/", (req, res) => {
  res.send("HTTP Security Headers Analyzer API is running!");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});