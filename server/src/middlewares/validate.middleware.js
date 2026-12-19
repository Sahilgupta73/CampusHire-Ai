/**
 * Recursively detect MongoDB operator injection keys (e.g. keys starting with '$' or containing '.').
 */
function findUnsafeOperatorKey(value, path = '') {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const hit = findUnsafeOperatorKey(value[i], `${path}[${i}]`);
      if (hit) return hit;
    }
    return null;
  }

  if (value !== null && typeof value === 'object') {
    for (const [key, nested] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        return path ? `${path}.${key}` : key;
      }
      const hit = findUnsafeOperatorKey(nested, path ? `${path}.${key}` : key);
      if (hit) return hit;
    }
  }

  return null;
}

function formatZodIssues(issues) {
  return issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : 'root',
    message: issue.message,
  }));
}

/**
 * Validate req.body against a Zod schema and block '$' operator injection.
 */
export function validateBody(schema) {
  return (req, res, next) => {
    const unsafeKey = findUnsafeOperatorKey(req.body);
    if (unsafeKey) {
      return res.status(400).json({
        message: 'Invalid request payload: prohibited operator syntax detected.',
        errors: [{ field: unsafeKey, message: 'Operator keys starting with "$" or containing "." are not allowed.' }],
      });
    }

    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = formatZodIssues(result.error.issues);
      return res.status(400).json({
        message: errors[0]?.message || 'Validation failed',
        errors,
      });
    }

    req.body = result.data;
    return next();
  };
}

/**
 * Validate req.query against a Zod schema and block '$' operator injection.
 */
export function validateQuery(schema) {
  return (req, res, next) => {
    const unsafeKey = findUnsafeOperatorKey(req.query);
    if (unsafeKey) {
      return res.status(400).json({
        message: 'Invalid query parameters: prohibited operator syntax detected.',
        errors: [{ field: unsafeKey, message: 'Operator keys starting with "$" or containing "." are not allowed.' }],
      });
    }

    const result = schema.safeParse(req.query);
    if (!result.success) {
      const errors = formatZodIssues(result.error.issues);
      return res.status(400).json({
        message: errors[0]?.message || 'Query validation failed',
        errors,
      });
    }

    req.validatedQuery = result.data;
    return next();
  };
}
