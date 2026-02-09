import { useEffect, useState } from 'react';
import { requestLogger, ApiLog } from '../services/request-logger';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function LogViewer() {
  const [logs, setLogs] = useState<ApiLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<ApiLog | null>(null);

  useEffect(() => {
    Promise.resolve().then(() => {
      setLogs(requestLogger.getLogs());
    });
    const unsubscribe = requestLogger.subscribe((updatedLogs) => {
      setLogs([...updatedLogs]); // Create new reference to trigger render
    });
    return unsubscribe;
  }, []);

  const getStatusColor = (status?: number) => {
    if (!status) return 'bg-gray-500';
    if (status >= 200 && status < 300) return 'bg-green-500';
    if (status >= 400 && status < 500) return 'bg-yellow-500';
    if (status >= 500) return 'bg-red-500';
    return 'bg-blue-500';
  };

  const getMethodColor = (method: string) => {
    switch (method.toUpperCase()) {
      case 'GET':
        return 'bg-blue-500';
      case 'POST':
        return 'bg-green-500';
      case 'PUT':
        return 'bg-yellow-500';
      case 'DELETE':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatJson = (data: unknown) => {
    try {
      if (typeof data === 'string') {
        // Try to parse stringified JSON
        try {
          return JSON.stringify(JSON.parse(data), null, 2);
        } catch {
          return data;
        }
      }
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>请求记录</CardTitle>
          <CardDescription>监控 API 调用详情</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={() => requestLogger.clearLogs()}>
          清空
        </Button>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-[600px] w-full px-4">
          <div className="space-y-2 py-2">
            {logs.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">暂无记录</div>
            ) : (
              logs.map((log) => (
                <Dialog key={log.id}>
                  <DialogTrigger asChild>
                    <div
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={() => setSelectedLog(log)}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <Badge className={`${getMethodColor(log.method)} w-16 justify-center`}>
                          {log.method}
                        </Badge>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-medium truncate" title={log.url}>
                            {log.url}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(log.timestamp).toLocaleTimeString()}
                            {log.duration ? ` · ${log.duration}ms` : ''}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {log.error ? (
                          <Badge variant="destructive">Error</Badge>
                        ) : (
                          <Badge className={`${getStatusColor(log.responseStatus)}`}>
                            {log.responseStatus || '...'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
                    <DialogHeader>
                      <DialogTitle>请求详情</DialogTitle>
                      <DialogDescription>
                        {new Date(log.timestamp).toLocaleString()} · {log.duration}ms
                      </DialogDescription>
                    </DialogHeader>

                    <div className="flex-1 overflow-hidden mt-4">
                      <Tabs defaultValue="response" className="h-full flex flex-col">
                        <TabsList>
                          <TabsTrigger value="response">Response</TabsTrigger>
                          <TabsTrigger value="request">Request</TabsTrigger>
                          <TabsTrigger value="info">General</TabsTrigger>
                        </TabsList>

                        <TabsContent value="response" className="flex-1 overflow-auto mt-2">
                          <div className="bg-muted p-4 rounded-md overflow-auto max-h-[50vh]">
                            {log.error ? (
                              <div className="text-red-500 font-mono whitespace-pre-wrap">
                                {log.error}
                              </div>
                            ) : (
                              <pre className="text-xs font-mono whitespace-pre-wrap">
                                {formatJson(log.responseBody)}
                              </pre>
                            )}
                          </div>
                        </TabsContent>

                        <TabsContent value="request" className="flex-1 overflow-auto mt-2">
                          <div className="bg-muted p-4 rounded-md overflow-auto max-h-[50vh]">
                            <div className="mb-2 font-semibold text-xs text-muted-foreground">
                              Body:
                            </div>
                            <pre className="text-xs font-mono whitespace-pre-wrap">
                              {formatJson(log.requestBody)}
                            </pre>
                          </div>
                        </TabsContent>

                        <TabsContent value="info" className="flex-1 overflow-auto mt-2">
                          <div className="space-y-2 text-sm">
                            <div className="grid grid-cols-[100px_1fr] gap-2">
                              <span className="font-semibold">ID:</span>
                              <span className="font-mono">{log.id}</span>

                              <span className="font-semibold">URL:</span>
                              <span className="font-mono break-all">{log.url}</span>

                              <span className="font-semibold">Method:</span>
                              <span>{log.method}</span>

                              <span className="font-semibold">Status:</span>
                              <span>{log.responseStatus || 'Pending'}</span>

                              <span className="font-semibold">Duration:</span>
                              <span>{log.duration}ms</span>
                            </div>
                          </div>
                        </TabsContent>
                      </Tabs>
                    </div>
                  </DialogContent>
                </Dialog>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
