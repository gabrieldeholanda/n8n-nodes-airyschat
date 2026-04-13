import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  IHttpRequestOptions,
  NodeApiError,
  ILoadOptionsFunctions,
  INodePropertyOptions,
  JsonObject,
} from 'n8n-workflow';

export class AirysChat implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'AirysChat',
    name: 'airysChat',
     
    icon: 'file:airys_icon.svg',
    group: ['transform'],
    version: 1,
    usableAsTool: true,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description: 'Consume AirysChat API',
    defaults: {
      name: 'AirysChat',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'airysChatApi',
        required: true,
      },
    ],
    requestDefaults: {
      baseURL: '={{$credentials.baseUrl}}/api/v1/accounts/{{$credentials.accountId}}',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    },
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Contact',
            value: 'contact',
          },
          {
            name: 'Conversation',
            value: 'conversation',
          },
          {
            name: 'Message',
            value: 'message',
          },
        ],
        default: 'message',
      },
      // --- CONTACT RESOURCE ---
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
          show: {
            resource: ['contact'],
          },
        },
        options: [
          {
            name: 'Search or Create',
            value: 'searchOrCreate',
            description: 'Search for a contact, and create if not found',
            action: 'Search or create a contact',
          },
        ],
        default: 'searchOrCreate',
      },
      {
        displayName: 'Phone Number',
        name: 'phoneNumber',
        type: 'string',
        required: true,
        displayOptions: {
          show: {
            resource: ['contact'],
            operation: ['searchOrCreate'],
          },
        },
        default: '',
        description: 'Phone number to search for (e.g. +5511999999999)',
      },
      {
        displayName: 'Name',
        name: 'name',
        type: 'string',
        required: true,
        displayOptions: {
          show: {
            resource: ['contact'],
            operation: ['searchOrCreate'],
          },
        },
        default: '',
        description: 'Name to use if creating a new contact',
      },
      {
        displayName: 'Email',
        name: 'email',
        type: 'string',
								placeholder: 'name@email.com',
        displayOptions: {
          show: {
            resource: ['contact'],
            operation: ['searchOrCreate'],
          },
        },
        default: '',
        description: 'Optional email for the contact',
      },
      {
        displayName: 'Custom Attributes',
        name: 'customAttributes',
        placeholder: 'Add Custom Attribute',
        type: 'fixedCollection',
        default: {},
        typeOptions: {
          multipleValues: true,
        },
        displayOptions: {
          show: {
            resource: ['contact'],
            operation: ['searchOrCreate'],
          },
        },
        options: [
          {
            name: 'attributes',
            displayName: 'Attribute',
            values: [
              {
                displayName: 'Key',
                name: 'key',
                type: 'string',
                default: '',
              },
              {
                displayName: 'Value',
                name: 'value',
                type: 'string',
                default: '',
              },
            ],
          },
        ],
      },
      // --- MESSAGE RESOURCE ---
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
          show: {
            resource: ['message'],
          },
        },
        options: [
          {
            name: 'Create',
            value: 'create',
            description: 'Create a message',
            action: 'Create a message',
          },
          {
            name: 'Send WhatsApp Template',
            value: 'sendTemplate',
            description: 'Send an approved WhatsApp template with variables and media',
            action: 'Send a whatsapp template',
          },
        ],
        default: 'create',
      },
      // Send WhatsApp Template Fields
      {
        displayName: 'Inbox Name or ID',
        name: 'inboxId',
        type: 'options',
        required: true,
        typeOptions: {
          loadOptionsMethod: 'getInboxes',
        },
        displayOptions: {
          show: {
            resource: ['message'],
            operation: ['sendTemplate'],
          },
        },
        default: '',
        description: 'Select the WhatsApp inbox to use. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code-examples/expressions/">expression</a>. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
      },
      {
        displayName: 'Conversation ID',
        name: 'conversationId',
        type: 'number',
        required: true,
        displayOptions: {
          show: {
            resource: ['message'],
            operation: ['sendTemplate'],
          },
        },
        default: 0,
        description: 'The ID of the conversation to send the template to',
      },
      {
        displayName: 'Template Name or ID',
        name: 'templateName',
        type: 'options',
        required: true,
        typeOptions: {
          loadOptionsMethod: 'getTemplates',
        },
        displayOptions: {
          show: {
            resource: ['message'],
            operation: ['sendTemplate'],
          },
        },
        default: '',
        description: 'Select the approved Meta WhatsApp Template. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code-examples/expressions/">expression</a>. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
      },
      {
        displayName: 'Template Language',
        name: 'templateLanguage',
        type: 'string',
        required: true,
        displayOptions: {
          show: {
            resource: ['message'],
            operation: ['sendTemplate'],
          },
        },
        default: 'pt_BR',
        description: 'The language code of the template (e.g. pt_BR, en_US)',
      },
      {
        displayName: 'Media Type',
        name: 'mediaType',
        type: 'options',
        displayOptions: {
          show: {
            resource: ['message'],
            operation: ['sendTemplate'],
          },
        },
        options: [
          { name: 'None', value: 'none' },
          { name: 'Image', value: 'image' },
          { name: 'Video', value: 'video' },
          { name: 'Document', value: 'document' },
        ],
        default: 'none',
        description: 'If the template requires a media header, select the type',
      },
      {
        displayName: 'Media URL',
        name: 'mediaUrl',
        type: 'string',
        displayOptions: {
          show: {
            resource: ['message'],
            operation: ['sendTemplate'],
            mediaType: ['image', 'video', 'document'],
          },
        },
        default: '',
        description: 'Public URL to the media file',
      },
      {
        displayName: 'Body Variables',
        name: 'bodyVariables',
        placeholder: 'Add Variable',
        type: 'fixedCollection',
        default: {},
        typeOptions: {
          multipleValues: true,
        },
        displayOptions: {
          show: {
            resource: ['message'],
            operation: ['sendTemplate'],
          },
        },
        options: [
          {
            name: 'variables',
            displayName: 'Variable',
            values: [
              {
                displayName: 'Index',
                name: 'index',
                type: 'string',
                default: '1',
                description: 'The variable index (e.g., 1 for {{1}})',
              },
              {
                displayName: 'Value',
                name: 'value',
                type: 'string',
                default: '',
                description: 'The text value for this variable',
              },
            ],
          },
        ],
      },
      {
        displayName: 'Button Parameters',
        name: 'buttonVariables',
        placeholder: 'Add Button Payload',
        type: 'fixedCollection',
        default: {},
        typeOptions: {
          multipleValues: true,
        },
        displayOptions: {
          show: {
            resource: ['message'],
            operation: ['sendTemplate'],
          },
        },
        options: [
          {
            name: 'buttons',
            displayName: 'Button',
            values: [
              {
                displayName: 'Payload/Parameter',
                name: 'parameter',
                type: 'string',
                default: '',
                description: 'The payload value (Quick Reply) or dynamic URL parameter',
              },
              {
                displayName: 'Type',
                name: 'type',
                type: 'options',
                options: [
                  { name: 'Quick Reply', value: 'quick_reply' },
                  { name: 'Dynamic URL', value: 'url' },
                ],
                default: 'quick_reply',
              },
            ],
          },
        ],
      },
    ],
  };

  methods = {
    loadOptions: {
      async getInboxes(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
        const returnData: INodePropertyOptions[] = [];
        try {
          const credentials = await this.getCredentials('airysChatApi');
          const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');
          const accountId = credentials.accountId as number;
          
          const response = await this.helpers.httpRequestWithAuthentication.call(this, 'airysChatApi', {
            method: 'GET',
            url: `${baseUrl}/api/v1/accounts/${accountId}/inboxes`,
            json: true,
          });
          const inboxes = response.payload || response;
          for (const inbox of inboxes) {
            if (inbox.channel_type === 'Channel::Whatsapp') {
              returnData.push({
                name: inbox.name,
                value: inbox.id,
              });
            }
          }
        } catch (error) {
          throw new NodeApiError(this.getNode(), error as JsonObject);
        }
        return returnData;
      },
      async getTemplates(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
        const returnData: INodePropertyOptions[] = [];
        try {
          const credentials = await this.getCredentials('airysChatApi');
          const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');
          const accountId = credentials.accountId as number;

          const response = await this.helpers.httpRequestWithAuthentication.call(this, 'airysChatApi', {
            method: 'GET',
            url: `${baseUrl}/api/v1/accounts/${accountId}/message_templates`,
            json: true,
          });
          const templates = response.payload || response;
          for (const template of templates) {
            returnData.push({
              name: `${template.name} (${template.language})`,
              value: template.name,
            });
          }
        } catch (error) {
          throw new NodeApiError(this.getNode(), error as JsonObject);
        }
        return returnData;
      },
    },
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const resource = this.getNodeParameter('resource', 0) as string;
    const operation = this.getNodeParameter('operation', 0) as string;
    
    const credentials = await this.getCredentials('airysChatApi');
    const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');
    const accountId = credentials.accountId as number;
    const endpoint = `${baseUrl}/api/v1/accounts/${accountId}`;

    for (let i = 0; i < items.length; i++) {
      try {
        if (resource === 'contact' && operation === 'searchOrCreate') {
          const phoneNumber = this.getNodeParameter('phoneNumber', i) as string;
          const name = this.getNodeParameter('name', i) as string;
          const email = this.getNodeParameter('email', i) as string;
          
          const customAttributes = {};
          const customAttrsInput = this.getNodeParameter('customAttributes.attributes', i, []) as Array<{ key: string; value: string }>;
          if (customAttrsInput.length > 0) {
            customAttrsInput.forEach((attr) => {
              (customAttributes as Record<string, string>)[attr.key] = attr.value;
            });
          }

          // Search first
          const searchOptions: IHttpRequestOptions = {
            method: 'GET',
            url: `${endpoint}/contacts/search`,
            qs: { q: phoneNumber },
            json: true,
          };
          
          const searchRes = await this.helpers.httpRequestWithAuthentication.call(
            this,
            'airysChatApi',
            searchOptions,
          );
          
          const foundContacts = searchRes.payload || searchRes;
          let finalContact = null;
          
          if (foundContacts.length > 0) {
            // Update the existing contact
            finalContact = foundContacts[0];
            const updateOptions: IHttpRequestOptions = {
              method: 'PUT',
              url: `${endpoint}/contacts/${finalContact.id}`,
              body: {
                name,
                email,
                custom_attributes: customAttributes,
              },
              json: true,
            };
            const updateRes = await this.helpers.httpRequestWithAuthentication.call(this, 'airysChatApi', updateOptions);
            finalContact = updateRes.payload || updateRes;
          } else {
            // Create new contact
            const createOptions: IHttpRequestOptions = {
              method: 'POST',
              url: `${endpoint}/contacts`,
              body: {
                inbox_id: null,
                name,
                email,
                phone_number: phoneNumber,
                custom_attributes: customAttributes,
              },
              json: true,
            };
            const createRes = await this.helpers.httpRequestWithAuthentication.call(this, 'airysChatApi', createOptions);
            finalContact = createRes.payload?.contact || createRes.payload || createRes;
          }

          returnData.push({ json: finalContact });
        }

        if (resource === 'message' && operation === 'sendTemplate') {
          const conversationId = this.getNodeParameter('conversationId', i) as number;
          const templateName = this.getNodeParameter('templateName', i) as string;
          const templateLanguage = this.getNodeParameter('templateLanguage', i) as string;
          const mediaType = this.getNodeParameter('mediaType', i) as string;
          
          const processedParams: Record<string, unknown> = {};
          
          if (mediaType !== 'none') {
            const mediaUrl = this.getNodeParameter('mediaUrl', i) as string;
            processedParams.header = {
              media_type: mediaType,
              media_url: mediaUrl,
            };
          }

          const bodyVars = this.getNodeParameter('bodyVariables.variables', i, []) as Array<{ index: string; value: string }>;
          if (bodyVars.length > 0) {
            processedParams.body = {};
            bodyVars.forEach((v) => {
              (processedParams.body as Record<string, string>)[v.index] = v.value;
            });
          }

          const btnVars = this.getNodeParameter('buttonVariables.buttons', i, []) as Array<{ type: string; parameter: string }>;
          if (btnVars.length > 0) {
            processedParams.buttons = btnVars.map((b) => ({
              type: b.type,
              parameter: b.parameter,
            }));
          }

          const body = {
            template_params: {
              name: templateName,
              category: 'UTILITY', // fallback
              language: templateLanguage,
              processed_params: processedParams,
            },
          };

          const options: IHttpRequestOptions = {
            method: 'POST',
            url: `${endpoint}/conversations/${conversationId}/messages`,
            body,
            json: true,
          };

          const responseData = await this.helpers.httpRequestWithAuthentication.call(
            this,
            'airysChatApi',
            options,
          );

          returnData.push({ json: responseData });
        }
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({ json: { error: (error as Error).message } });
        } else {
          throw new NodeApiError(this.getNode(), error as JsonObject);
        }
      }
    }
    return [returnData];
  }
}
