import { describeUsabilityModuleContract } from '../../../test/contract/usability-module.contract.js';
import { CardSortingUsabilityModule } from './card-sorting-usability-module.js';

describeUsabilityModuleContract(
  'CardSortingUsabilityModule',
  () => new CardSortingUsabilityModule(),
);
