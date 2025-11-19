import { addNavMenuItem, registerFormInputComponent } from '@vendure/admin-ui/core';
import { VariantSerialCodeControlComponent } from './components/barcode-ui';
export default [
registerFormInputComponent(
  'variant-serial-code-control',
  VariantSerialCodeControlComponent
),
];
