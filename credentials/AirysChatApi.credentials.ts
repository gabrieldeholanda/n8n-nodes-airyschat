import {
  IAuthenticateGeneric,
  ICredentialType,
  ICredentialTestRequest,
  INodeProperties,
  Icon,
} from 'n8n-workflow';

export class AirysChatApi implements ICredentialType {
  name = 'airysChatApi';
  displayName = 'AirysChat API';
  documentationUrl = 'https://www.chatwoot.com/developers/api/';
  icon: Icon = 'file:airys_icon.svg';
  properties: INodeProperties[] = [
    {
      displayName: 'Base URL',
      name: 'baseUrl',
      type: 'string',
      default: 'https://app.airyschat.com',
      required: true,
      description: 'The base URL for the AirysChat installation',
    },
    {
      displayName: 'Access Token',
      name: 'accessToken',
      type: 'string',
      typeOptions: {
        password: true,
      },
      default: '',
      required: true,
      description: 'The API access token for your user or bot',
    },
    {
      displayName: 'Account ID',
      name: 'accountId',
      type: 'number',
      default: 1,
      required: true,
      description: 'The ID of the AirysChat account you are working with',
    }
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        api_access_token: '={{$credentials.accessToken}}',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: '={{$credentials.baseUrl}}',
      url: '/api/v1/profile',
      method: 'GET',
    },
  };
}
