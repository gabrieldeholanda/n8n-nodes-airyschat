import {
  IHookFunctions,
  IWebhookFunctions,
  INodeType,
  INodeTypeDescription,
  IWebhookResponseData,
  JsonObject,
} from 'n8n-workflow';

export class AirysChatTrigger implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'AirysChat Trigger',
    name: 'airysChatTrigger',
     
    icon: 'file:airys_icon.svg',
    group: ['trigger'],
    version: 1,
    usableAsTool: true,
    description: 'Starts the workflow when an AirysChat event occurs',
    defaults: {
      name: 'AirysChat Trigger',
    },
    inputs: [],
    outputs: ['main'],
    credentials: [
      {
        name: 'airysChatApi',
        required: true,
      },
    ],
    webhooks: [
      {
        name: 'default',
        httpMethod: 'POST',
        responseMode: 'onReceived',
        path: 'webhook',
      },
    ],
    properties: [
      {
        displayName: 'Events',
        name: 'events',
        type: 'multiOptions',
        required: true,
        default: ['message_created'],
        options: [
          {
            name: 'Contact Created',
            value: 'contact_created',
          },
          {
            name: 'Contact Updated',
            value: 'contact_updated',
          },
          {
            name: 'Conversation Created',
            value: 'conversation_created',
          },
          {
            name: 'Conversation Status Changed',
            value: 'conversation_status_changed',
          },
          {
            name: 'Conversation Updated',
            value: 'conversation_updated',
          },
          {
            name: 'Message Created',
            value: 'message_created',
          },
          {
            name: 'Message Updated',
            value: 'message_updated',
          },
          {
            name: 'Webwidget Triggered',
            value: 'webwidget_triggered',
          },
        ],
      },
    ],
  };

  webhookMethods = {
    default: {
      async checkExists(this: IHookFunctions): Promise<boolean> {
        const webhookData = this.getWorkflowStaticData('node');
        const webhookUrl = this.getNodeWebhookUrl('default');
        
        const credentials = await this.getCredentials('airysChatApi');
        const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');
        const accountId = credentials.accountId as number;

        try {
          const response = await this.helpers.httpRequestWithAuthentication.call(this, 'airysChatApi', {
            method: 'GET',
            url: `${baseUrl}/api/v1/accounts/${accountId}/webhooks`,
            json: true,
          });
          const webhooks = response.payload || response;
          for (const webhook of webhooks) {
            if (webhook.url === webhookUrl) {
              webhookData.webhookId = webhook.id;
              return true;
            }
          }
        } catch {
          return false;
        }
        return false;
      },
      async create(this: IHookFunctions): Promise<boolean> {
        const webhookUrl = this.getNodeWebhookUrl('default');
        const webhookData = this.getWorkflowStaticData('node');
        const events = this.getNodeParameter('events', []) as string[];
        
        const credentials = await this.getCredentials('airysChatApi');
        const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');
        const accountId = credentials.accountId as number;

        try {
          const response = await this.helpers.httpRequestWithAuthentication.call(this, 'airysChatApi', {
            method: 'POST',
            url: `${baseUrl}/api/v1/accounts/${accountId}/webhooks`,
            body: {
              webhook: {
                url: webhookUrl,
                subscriptions: events,
              }
            },
            json: true,
          });
          const webhook = response.payload?.webhook || response.payload || response;
          if (webhook.id) {
            webhookData.webhookId = webhook.id;
            return true;
          }
        } catch {
          return false;
        }
        return false;
      },
      async delete(this: IHookFunctions): Promise<boolean> {
        const webhookData = this.getWorkflowStaticData('node');
        
        if (!webhookData.webhookId) {
          return false;
        }
        
        const credentials = await this.getCredentials('airysChatApi');
        const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');
        const accountId = credentials.accountId as number;

        try {
          await this.helpers.httpRequestWithAuthentication.call(this, 'airysChatApi', {
            method: 'DELETE',
            url: `${baseUrl}/api/v1/accounts/${accountId}/webhooks/${webhookData.webhookId}`,
          });
          delete webhookData.webhookId;
          return true;
        } catch {
          return false;
        }
      },
    },
  };

  async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
    const req = this.getRequestObject();
    const events = this.getNodeParameter('events', []) as string[];
    
    const eventType = req.body?.event;
    
    if (eventType && events.includes(eventType)) {
      return {
        workflowData: [
          this.helpers.returnJsonArray(req.body as JsonObject),
        ],
      };
    }

    return {
      workflowData: [
        this.helpers.returnJsonArray(req.body as JsonObject),
      ],
    };
  }
}
