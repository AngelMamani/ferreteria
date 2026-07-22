import { LoginUseCase } from '@application/use-cases/auth/LoginUseCase.ts'
import { LogoutUseCase } from '@application/use-cases/auth/LogoutUseCase.ts'
import { GetSessionUseCase } from '@application/use-cases/auth/GetSessionUseCase.ts'
import { SearchProductsUseCase } from '@application/use-cases/pos/SearchProductsUseCase.ts'
import { GetProductByCodeUseCase } from '@application/use-cases/pos/GetProductByCodeUseCase.ts'
import { CreateSaleUseCase } from '@application/use-cases/pos/CreateSaleUseCase.ts'
import {
  ListProductsUseCase,
  CreateProductUseCase,
  UpdateProductUseCase,
  GetProductByIdUseCase,
  DeleteProductUseCase,
} from '@application/use-cases/inventory/ProductUseCases.ts'
import {
  ListCategoriesUseCase,
  CreateCategoryUseCase,
  UpdateCategoryUseCase,
  ValidateProductCategoryUseCase,
} from '@application/use-cases/categories/CategoryUseCases.ts'
import {
  ListClientsUseCase,
  CreateClientUseCase,
  UpdateClientUseCase,
} from '@application/use-cases/clients/ClientUseCases.ts'
import {
  ListSuppliersUseCase,
  CreateSupplierUseCase,
  UpdateSupplierUseCase,
} from '@application/use-cases/suppliers/SupplierUseCases.ts'
import {
  ListPurchasesUseCase,
  CreatePurchaseUseCase,
} from '@application/use-cases/purchases/PurchaseUseCases.ts'
import { ListSalesUseCase } from '@application/use-cases/sales/SaleUseCases.ts'
import { GetReportsDashboardUseCase } from '@application/use-cases/reports/ReportUseCases.ts'
import {
  ListUsersUseCase,
  CreateUserUseCase,
  UpdateUserUseCase,
} from '@application/use-cases/users/UserUseCases.ts'
import {
  GetStoreSettingsUseCase,
  UpdateStoreSettingsUseCase,
} from '@application/use-cases/settings/SettingsUseCases.ts'
import { AuthorizationService } from '@application/services/AuthorizationService.ts'
import { FirebaseAuthRepository } from '@infrastructure/auth/FirebaseAuthRepository.ts'
import { FirebaseUserAuthService } from '@infrastructure/auth/FirebaseUserAuthService.ts'
import { FirestoreUserRepository } from '@infrastructure/firestore/FirestoreUserRepository.ts'
import {
  FirestoreProductRepository,
  FirestoreSaleRepository,
} from '@infrastructure/firestore/FirestorePosRepository.ts'
import { FirestoreCategoryRepository } from '@infrastructure/firestore/FirestoreCategoryRepository.ts'
import { FirestoreClientRepository } from '@infrastructure/firestore/FirestoreClientRepository.ts'
import { FirestoreSupplierRepository } from '@infrastructure/firestore/FirestoreSupplierRepository.ts'
import { FirestorePurchaseRepository } from '@infrastructure/firestore/FirestorePurchaseRepository.ts'
import { FirestoreSettingsRepository } from '@infrastructure/firestore/FirestoreSettingsRepository.ts'
import { FirestoreConnectionService } from '@infrastructure/firestore/FirestoreConnectionService.ts'
import { TokenService } from '@infrastructure/security/TokenService.ts'
import { SessionStorageAdapter } from '@infrastructure/security/SessionStorageAdapter.ts'
import { RateLimiter } from '@infrastructure/security/RateLimiter.ts'

const tokenService = new TokenService()
const sessionStorage = new SessionStorageAdapter()
const rateLimiter = new RateLimiter()
const firestoreUserRepository = new FirestoreUserRepository()
const authRepository = new FirebaseAuthRepository(firestoreUserRepository)
const firestoreConnectionService = new FirestoreConnectionService()
const productRepository = new FirestoreProductRepository()
const saleRepository = new FirestoreSaleRepository()
const categoryRepository = new FirestoreCategoryRepository()
const supplierRepository = new FirestoreSupplierRepository()
const clientRepository = new FirestoreClientRepository()
const purchaseRepository = new FirestorePurchaseRepository()
const settingsRepository = new FirestoreSettingsRepository()
const userAuthService = new FirebaseUserAuthService()

const authorizationService = new AuthorizationService()
const validateProductCategoryUseCase = new ValidateProductCategoryUseCase(categoryRepository)

export const container = {
  tokenService,
  sessionStorage,
  rateLimiter,
  authRepository,
  firestoreUserRepository,
  firestoreConnectionService,
  productRepository,
  saleRepository,
  categoryRepository,
  supplierRepository,
  clientRepository,
  purchaseRepository,
  settingsRepository,
  authorizationService,
  loginUseCase: new LoginUseCase(authRepository, sessionStorage, rateLimiter),
  logoutUseCase: new LogoutUseCase(authRepository, sessionStorage),
  getSessionUseCase: new GetSessionUseCase(authRepository, sessionStorage, tokenService),
  searchProductsUseCase: new SearchProductsUseCase(productRepository),
  getProductByCodeUseCase: new GetProductByCodeUseCase(productRepository),
  createSaleUseCase: new CreateSaleUseCase(productRepository, clientRepository, saleRepository),
  listSalesUseCase: new ListSalesUseCase(saleRepository),
  listProductsUseCase: new ListProductsUseCase(productRepository),
  createProductUseCase: new CreateProductUseCase(productRepository, validateProductCategoryUseCase),
  updateProductUseCase: new UpdateProductUseCase(productRepository, validateProductCategoryUseCase),
  getProductByIdUseCase: new GetProductByIdUseCase(productRepository),
  deleteProductUseCase: new DeleteProductUseCase(productRepository),
  listCategoriesUseCase: new ListCategoriesUseCase(categoryRepository),
  createCategoryUseCase: new CreateCategoryUseCase(categoryRepository),
  updateCategoryUseCase: new UpdateCategoryUseCase(categoryRepository, productRepository),
  listClientsUseCase: new ListClientsUseCase(clientRepository),
  createClientUseCase: new CreateClientUseCase(clientRepository),
  updateClientUseCase: new UpdateClientUseCase(clientRepository),
  listSuppliersUseCase: new ListSuppliersUseCase(supplierRepository),
  createSupplierUseCase: new CreateSupplierUseCase(supplierRepository),
  updateSupplierUseCase: new UpdateSupplierUseCase(supplierRepository),
  listPurchasesUseCase: new ListPurchasesUseCase(purchaseRepository),
  createPurchaseUseCase: new CreatePurchaseUseCase(
    productRepository,
    supplierRepository,
    purchaseRepository,
  ),
  getReportsDashboardUseCase: new GetReportsDashboardUseCase(
    saleRepository,
    purchaseRepository,
    productRepository,
    clientRepository,
  ),
  listUsersUseCase: new ListUsersUseCase(firestoreUserRepository),
  createUserUseCase: new CreateUserUseCase(firestoreUserRepository, userAuthService),
  updateUserUseCase: new UpdateUserUseCase(firestoreUserRepository),
  getStoreSettingsUseCase: new GetStoreSettingsUseCase(settingsRepository),
  updateStoreSettingsUseCase: new UpdateStoreSettingsUseCase(settingsRepository),
} as const

export type Container = typeof container
