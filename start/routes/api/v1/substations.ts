import { middleware } from "#start/kernel"
import SubstationsController from "#substation/controllers/substations_controller"
import router from "@adonisjs/core/services/router"

export const substationsRoutes = router
  .group(() => {
    router.get('/', [SubstationsController, 'index'])
    router.post('/', [SubstationsController, 'store'])
    router.get('/select-options', [SubstationsController, 'getSubstationsForSelect'])
    router.get('/download-substations-excel', [SubstationsController, 'downloadSubstationsExcel'])
    router.get('/download-substations-telemechanics-devices-excel', [SubstationsController, 'downloadSubstationsSubstationsTelemechanicsDevicesExcel'])
    router.get('/:id/info', [SubstationsController, 'getSubstationInfo'])
    router.get('/:id', [SubstationsController, 'getSubstation'])
    router.get('/:id/note', [SubstationsController, 'getSubstationNote'])
    // router.get('/:id/key-defect', [SubstationsController, 'getSubstationKeyDefect']) // Отключен тк ЖД не используется
    router.patch('/:id', [SubstationsController, 'update'])
    router.patch('/:id/note', [SubstationsController, 'updateNote'])
    // router.patch('/:id/add-key-defects', [SubstationsController, 'updateKeyDefectSubstation'])  /// Отключен тк ЖД не используется
    router.delete('/:id', [SubstationsController, 'destroy'])
  })
  .prefix('/substations')
  .use([middleware.auth()])
