import { Request, Response, NextFunction } from 'express';

export interface RequestWithUser extends Request {
  user?: {
    id: string;
    email: string;
    role: 'user' | 'institution' | 'admin';
    institutionId?: string;
  };
  requestId?: string;
}

export const requestLogger = (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
) => {
  // Generate unique request ID
  req.requestId = generateRequestId();
  
  const startTime = Date.now();
  const { method, url, ip, headers } = req;
  
  // Log request start
  console.log(`[${new Date().toISOString()}] ${req.requestId} - ${method} ${url} - IP: ${ip}`);
  
  // Override res.json to log response
  const originalJson = res.json;
  res.json = function (body: any) {
    const duration = Date.now() - startTime;
    const { statusCode } = res;
    
    // Log response
    console.log(
      `[${new Date().toISOString()}] ${req.requestId} - ${method} ${url} - ${statusCode} - ${duration}ms`
    );
    
    // Log user info if available
    if (req.user) {
      console.log(`[${new Date().toISOString()}] ${req.requestId} - User: ${req.user.email} (${req.user.role})`);
    }
    
    // Log error responses in more detail
    if (statusCode >= 400) {
      console.error(
        `[${new Date().toISOString()}] ${req.requestId} - ERROR ${statusCode}: ${JSON.stringify(body, null, 2)}`
      );
    }
    
    return originalJson.call(this, body);
  };
  
  next();
};

const generateRequestId = (): string => {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
};
