import { Router } from "express";
import type { OpenAPIObject } from "openapi3-ts/oas30";
import swaggerUi from "swagger-ui-express";

export function mountDocs(
  spec: OpenAPIObject,
  customSiteTitle = "Kakeibo API Documentation"
): Router {
  const router = Router();

  router.get("/openapi.json", (_req, res) => {
    res.json(spec);
  });

  router.use(
    "/",
    swaggerUi.serve,
    swaggerUi.setup(spec, {
      customSiteTitle,
      swaggerOptions: {
        persistAuthorization: true,
      },
    })
  );

  return router;
}
