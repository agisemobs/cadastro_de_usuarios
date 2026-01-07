// ===== CLASSE PRINCIPAL DE VALIDAÇÃO =====
class FormValidator {
    constructor() {
        this.form = document.getElementById('cadastroForm');
        if (this.form) {
            this.initializeEventListeners();
            this.setupMasks();
            this.setupUppercaseConversion();
            this.setupCEPLookup();
        }
    }

    initializeEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.form.addEventListener('input', (e) => this.validateField(e.target));
        this.form.addEventListener('blur', (e) => this.validateField(e.target), true);
    }

    setupMasks() {
        // Máscara CPF
        const cpfInput = document.getElementById('cpf');
        if (cpfInput) {
            cpfInput.addEventListener('input', function (e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length <= 11) {
                    value = value.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
                    e.target.value = value;
                }
            });
        }

        // Máscara CEP
        const cepInputs = document.querySelectorAll('#cep, #cepEmpresa');
        cepInputs.forEach(cepInput => {
            if (cepInput) {
                cepInput.addEventListener('input', function (e) {
                    let value = e.target.value.replace(/\D/g, '');
                    if (value.length <= 8) {
                        value = value.replace(/(\d{5})(\d{3})/, '$1-$2');
                        e.target.value = value;
                    }
                });
            }
        });

        // Máscara RG
        const rgInput = document.getElementById('rg');
        if (rgInput) {
            rgInput.addEventListener('input', function (e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length <= 9) {
                    e.target.value = value;
                }
            });
        }

        // Máscara Telefone
        const telefoneInputs = document.querySelectorAll('input[type="tel"]');
        telefoneInputs.forEach(input => {
            input.addEventListener('input', function (e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length <= 11) {
                    if (value.length <= 10) {
                        value = value.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
                    } else {
                        value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
                    }
                    e.target.value = value;
                }
            });
        });
    }

    setupUppercaseConversion() {
        const fieldsToUppercase = this.form.querySelectorAll(
            'input:not([type="email"]):not([type="radio"]):not([type="checkbox"]):not([type="date"]), textarea, select'
        );
        fieldsToUppercase.forEach(field => {
            field.addEventListener('input', function () {
                if (field.type !== 'email' && field.tagName !== 'SELECT') {
                    const cursorPos = this.selectionStart;
                    this.value = this.value.toUpperCase();
                    this.setSelectionRange(cursorPos, cursorPos);
                }
            });
        });
    }

    setupCEPLookup() {
        // CEP Residencial
        const cepInput = document.getElementById('cep');
        if (cepInput) {
            cepInput.addEventListener('blur', async (e) => {
                const cep = e.target.value.replace(/\D/g, '');
                if (cep.length === 8) {
                    await this.buscarCEP(cep, 'cep', 'endereco');
                }
            });
        }

        // CEP da Empresa
        const cepEmpresaInput = document.getElementById('cepEmpresa');
        if (cepEmpresaInput) {
            cepEmpresaInput.addEventListener('blur', async (e) => {
                const cep = e.target.value.replace(/\D/g, '');
                if (cep.length === 8) {
                    await this.buscarCEP(cep, 'cepEmpresa', 'enderecoEmpresaCompleto');
                }
            });
        }
    }

    async buscarCEP(cep, cepFieldId, enderecoFieldId) {
        const cepInput = document.getElementById(cepFieldId);
        const enderecoInput = document.getElementById(enderecoFieldId);
        
        if (!enderecoInput) return;

        try {
            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const data = await response.json();

            if (!data.erro) {
                const endereco = `${data.logradouro}, ${data.bairro}, ${data.localidade} - ${data.uf}`;
                enderecoInput.value = endereco.toUpperCase();
                enderecoInput.classList.add('valid');
                
                if (cepInput) {
                    cepInput.classList.add('valid');
                    const errorElement = document.getElementById(`${cepFieldId}-error`);
                    if (errorElement) {
                        errorElement.style.display = 'none';
                    }
                }
            } else {
                alert('CEP não encontrado!');
                if (cepInput) {
                    cepInput.classList.add('invalid');
                }
            }
        } catch (error) {
            console.error('Erro ao buscar CEP:', error);
            alert('Erro ao buscar CEP. Verifique sua conexão com a internet.');
        }
    }

    validateField(field) {
        const fieldName = field.name || field.id;
        const value = field.value.trim();
        const errorElement = document.getElementById(`${fieldName}-error`);
        let isValid = true;
        let errorMessage = '';

        switch (fieldName) {
            case 'nomeCompleto':
                if (!value) {
                    errorMessage = 'Nome completo é obrigatório';
                    isValid = false;
                } else if (value.length < 3) {
                    errorMessage = 'Nome deve ter pelo menos 3 caracteres';
                    isValid = false;
                } else if (!/^[A-Za-zÀ-ÿ\s]+$/.test(value)) {
                    errorMessage = 'Nome deve conter apenas letras e espaços';
                    isValid = false;
                }
                break;

            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!value) {
                    errorMessage = 'E-mail é obrigatório';
                    isValid = false;
                } else if (!emailRegex.test(value)) {
                    errorMessage = 'E-mail inválido';
                    isValid = false;
                }
                break;

            case 'cpf':
                if (!value) {
                    errorMessage = 'CPF é obrigatório';
                    isValid = false;
                } else if (!this.validateCPF(value)) {
                    errorMessage = 'CPF inválido';
                    isValid = false;
                }
                break;

            case 'cep':
            case 'cepEmpresa':
                if (!value) {
                    errorMessage = 'CEP é obrigatório';
                    isValid = false;
                } else if (!/^\d{5}-\d{3}$/.test(value)) {
                    errorMessage = 'CEP inválido. Use: 00000-000';
                    isValid = false;
                }
                break;

            case 'dataNascimento':
                if (!value) {
                    errorMessage = 'Data de nascimento é obrigatória';
                    isValid = false;
                } else {
                    const birthDate = new Date(value);
                    const today = new Date();
                    const age = today.getFullYear() - birthDate.getFullYear();
                    if (age < 16 || age > 100) {
                        errorMessage = 'Idade deve estar entre 16 e 100 anos';
                        isValid = false;
                    }
                }
                break;

            case 'telefone':
            case 'telefoneEmpresa':
                if (fieldName === 'telefone' && !value) {
                    errorMessage = 'Telefone é obrigatório';
                    isValid = false;
                } else if (value && !/^\(\d{2}\)\s\d{4,5}-\d{4}$/.test(value)) {
                    errorMessage = 'Formato inválido. Use: (99) 91234-5678';
                    isValid = false;
                }
                break;

            case 'razaoSocial':
            case 'cargo':
            case 'funcao':
            case 'numeroRegistro':
            case 'tipoRegistro':
                if (!value) {
                    errorMessage = 'Este campo é obrigatório';
                    isValid = false;
                }
                break;

            case 'outroRegistro':
                const tipoRegistro = document.getElementById('tipoRegistro');
                if (tipoRegistro && tipoRegistro.value === 'OUTRO' && !value) {
                    errorMessage = 'Informe o tipo de registro';
                    isValid = false;
                }
                break;
        }

        if (fieldName === 'rtPrincipal') {
            const radioButtons = document.querySelectorAll('input[name="rtPrincipal"]');
            const isChecked = Array.from(radioButtons).some(radio => radio.checked);
            if (!isChecked) {
                errorMessage = 'Selecione uma opção';
                isValid = false;
            }
        }

        if (errorElement) {
            if (isValid) {
                errorElement.style.display = 'none';
                field.classList.remove('invalid');
                field.classList.add('valid');
            } else {
                errorElement.textContent = errorMessage;
                errorElement.style.display = 'block';
                field.classList.remove('valid');
                field.classList.add('invalid');
            }
        }

        return isValid;
    }

    validateCPF(cpf) {
        cpf = cpf.replace(/\D/g, '');
        if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

        let sum = 0;
        for (let i = 0; i < 9; i++) sum += parseInt(cpf.charAt(i)) * (10 - i);
        let digit1 = 11 - (sum % 11);
        if (digit1 > 9) digit1 = 0;

        sum = 0;
        for (let i = 0; i < 10; i++) sum += parseInt(cpf.charAt(i)) * (11 - i);
        let digit2 = 11 - (sum % 11);
        if (digit2 > 9) digit2 = 0;

        return digit1 === parseInt(cpf.charAt(9)) && digit2 === parseInt(cpf.charAt(10));
    }

    validateForm() {
        const fields = this.form.querySelectorAll('input[required], select[required], textarea[required]');
        let isFormValid = true;

        fields.forEach(field => {
            if (!this.validateField(field)) {
                isFormValid = false;
            }
        });

        // Validação RT Principal
        const rtRadios = document.querySelectorAll('input[name="rtPrincipal"]');
        const rtChecked = Array.from(rtRadios).some(radio => radio.checked);
        const rtError = document.getElementById('rtPrincipal-error');
        if (rtError) {
            if (!rtChecked) {
                rtError.textContent = 'Selecione uma opção';
                rtError.style.display = 'block';
                isFormValid = false;
            } else {
                rtError.style.display = 'none';
            }
        }

        // Validação Atividades (apenas para contratada)
        const atividadesError = document.getElementById('atividades-error');
        if (atividadesError) {
            const atividades = document.querySelectorAll('input[name="atividades"]:checked');
            if (atividades.length === 0) {
                atividadesError.textContent = 'Selecione pelo menos uma atividade';
                atividadesError.style.display = 'block';
                isFormValid = false;
            } else {
                atividadesError.style.display = 'none';
            }
        }

        return isFormValid;
    }

    handleSubmit(event) {
        event.preventDefault();
        const isValid = this.validateForm();
        if (isValid) {
            console.log('Formulário válido - pronto para envio');
        } else {
            const firstError = this.form.querySelector('.invalid');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }
}

// ===== CLASSE DE GERAÇÃO DE EXCEL =====
class ExcelExporter {
    constructor() {
        this.formData = {};
    }

    collectFormData() {
        const form = document.getElementById('cadastroForm');

        // Coleta dados do formulário
        this.formData = {
            'Nome Completo': this.formatValue(form.nomeCompleto?.value, 'text'),
            'E-mail': form.email?.value.trim() || ' ',
            'CPF': this.formatValue(form.cpf?.value, 'text'),
            'RG': this.formatValue(form.rg?.value, 'text'),
            'Data de Nascimento': this.formatValue(form.dataNascimento?.value, 'date'),
            'Telefone': this.formatValue(form.telefone?.value, 'text'),
            'CEP': this.formatValue(form.cep?.value, 'text'),
            'Endereço Residencial': this.formatValue(form.endereco?.value, 'text'),
            'Número': this.formatValue(form.numero?.value, 'text'),
            'Complemento': this.formatValue(form.endereco_complemento?.value, 'text'),
            'Razão Social': this.formatValue(form.razaoSocial?.value, 'text'),
            'Telefone da Empresa': this.formatValue(form.telefoneEmpresa?.value, 'text'),
            'CEP da Empresa': this.formatValue(form.cepEmpresa?.value, 'text'),
            'Endereço da Empresa': this.getEnderecoEmpresaCompleto(),
            'Cargo': this.formatValue(form.cargo?.value, 'text'),
            'Função': this.formatValue(form.funcao?.value, 'text'),
            'Matrícula': this.formatValue(form.matricula?.value, 'text'),
            'Tipo de Registro': this.getTipoRegistro(),
            'Número de Registro': this.formatValue(form.numeroRegistro?.value, 'text'),
            'RT Principal / Ato de Designação': this.getRTPrincipal(),
            'Atividades': this.getAtividades(),
            'Número do Contrato': this.formatValue(form.contrato?.value, 'text'),
            'Secretaria': this.formatValue(form.secretaria?.value, 'text')
        };
    }

    getEnderecoEmpresaCompleto() {
        const form = document.getElementById('cadastroForm');
        const enderecoCompleto = form.enderecoEmpresaCompleto?.value?.trim();
        const numero = form.numeroEmpresa?.value?.trim();
        const complemento = form.complementoEmpresa?.value?.trim();
        
        if (!enderecoCompleto && !numero && !complemento) return ' ';
        
        let endereco = enderecoCompleto || '';
        if (numero) {
            endereco += (endereco ? ', Nº ' : 'Nº ') + numero;
        }
        if (complemento) {
            endereco += (endereco ? ', ' : '') + complemento;
        }
        
        return endereco.toUpperCase() || ' ';
    }

    formatValue(value, type) {
        if (!value || value.trim() === '') return ' ';

        if (type === 'text') {
            return value.trim().toUpperCase();
        }

        if (type === 'date') {
            return this.formatDateToBrazilian(value);
        }

        return value.trim();
    }

    formatDateToBrazilian(dateValue) {
        if (!dateValue) return ' ';

        try {
            const [year, month, day] = dateValue.split('-');
            return `${day}/${month}/${year}`;
        } catch (error) {
            console.error('Erro ao formatar data:', error);
            return dateValue;
        }
    }

    getTipoRegistro() {
        const tipoRegistroSelect = document.getElementById('tipoRegistro');
        if (!tipoRegistroSelect) return ' ';

        const tipo = tipoRegistroSelect.value;
        
        if (tipo === 'OUTRO') {
            const outroRegistro = document.getElementById('outroRegistro');
            return outroRegistro?.value.trim().toUpperCase() || ' ';
        }
        
        return tipo ? tipo.toUpperCase() : ' ';
    }

    getRTPrincipal() {
        const rtRadio = document.querySelector('input[name="rtPrincipal"]:checked');
        if (rtRadio) {
            return rtRadio.value === 'sim' ? 'SIM' : 'NÃO';
        }
        return ' ';
    }

    getAtividades() {
        const atividades = document.querySelectorAll('input[name="atividades"]:checked');
        if (atividades.length === 0) return ' ';

        const atividadesTexto = {
            'calculo': 'LANÇAR/EDITAR MEMÓRIA DE CÁLCULO/MEDIÇÃO',
            'diario': 'LANÇAR/EDITAR DIÁRIO DE OBRA',
            'leitura': 'SOMENTE LEITURA E ACOMPANHAMENTO DE INFORMAÇÕES'
        };

        return Array.from(atividades)
            .map(cb => atividadesTexto[cb.value] || cb.value.toUpperCase())
            .join('; ');
    }

    generateExcelContent() {
        const headers = Object.keys(this.formData);
        const values = Object.values(this.formData);

        const worksheetData = [
            headers,
            values
        ];

        return worksheetData;
    }

    downloadExcel() {
        const validator = new FormValidator();
        if (!validator.validateForm()) {
            alert('Por favor, corrija os erros no formulário antes de gerar o Excel.');
            return;
        }

        const loading = document.getElementById('loading');
        if (loading) {
            loading.style.display = 'flex';
        }

        setTimeout(() => {
            try {
                this.collectFormData();
                const worksheetData = this.generateExcelContent();

                const wb = XLSX.utils.book_new();
                const ws = XLSX.utils.aoa_to_sheet(worksheetData);

                const colWidths = Object.keys(this.formData).map(header => ({
                    wch: Math.max(header.length, 20)
                }));
                ws['!cols'] = colWidths;

                const headerRange = XLSX.utils.decode_range(ws['!ref']);
                for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
                    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
                    if (!ws[cellAddress]) continue;

                    ws[cellAddress].s = {
                        font: { bold: true, color: { rgb: "FFFFFF" } },
                        fill: { fgColor: { rgb: "2980B9" } },
                        alignment: { horizontal: "center", vertical: "center" }
                    };
                }

                XLSX.utils.book_append_sheet(wb, ws, "Cadastro de Usuário");

                const fileName = `cadastro_usuario_${this.getFormattedDateTime()}.xlsx`;
                XLSX.writeFile(wb, fileName);

                this.showSuccessMessage();

            } catch (error) {
                console.error('Erro ao gerar Excel:', error);
                alert('Erro ao gerar o arquivo Excel. Verifique se a biblioteca SheetJS está carregada.');
            } finally {
                if (loading) {
                    loading.style.display = 'none';
                }
            }
        }, 500);
    }

    showSuccessMessage() {
        const successBanner = document.getElementById('successBanner');
        if (successBanner) {
            successBanner.textContent = '✅ Arquivo Excel gerado com sucesso!';
            successBanner.style.display = 'block';

            setTimeout(() => {
                successBanner.style.display = 'none';
            }, 3000);
        }
    }

    getFormattedDateTime() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hour = String(now.getHours()).padStart(2, '0');
        const minute = String(now.getMinutes()).padStart(2, '0');

        return `${year}${month}${day}_${hour}${minute}`;
    }
}

// ===== FUNÇÕES GLOBAIS =====
function CSVGenerator() {
    const exporter = new ExcelExporter();
    exporter.downloadExcel();
}

function limparFormulario() {
    const form = document.getElementById('cadastroForm');
    if (form) {
        form.reset();
        
        // Limpa todas as mensagens de erro
        const errorMessages = document.querySelectorAll('.error-message');
        errorMessages.forEach(msg => msg.style.display = 'none');

        // Remove classes de validação
        const fields = document.querySelectorAll('input, textarea, select');
        fields.forEach(field => {
            field.classList.remove('valid', 'invalid');
        });

        // Esconde mensagem de sucesso
        const successBanner = document.getElementById('successBanner');
        if (successBanner) {
            successBanner.style.display = 'none';
        }

        // Reseta campos específicos que são readonly
        const endereco = document.getElementById('endereco');
        if (endereco) {
            endereco.value = '';
        }

        const enderecoEmpresaCompleto = document.getElementById('enderecoEmpresaCompleto');
        if (enderecoEmpresaCompleto) {
            enderecoEmpresaCompleto.value = '';
        }

        // Esconde campo "Outro Registro" se estiver visível
        const outroRegistroGroup = document.getElementById('outroRegistroGroup');
        if (outroRegistroGroup) {
            outroRegistroGroup.style.display = 'none';
        }
    }
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function () {
    new FormValidator();

    const resetButton = document.querySelector('button[type="reset"]');
    if (resetButton) {
        resetButton.addEventListener('click', limparFormulario);
    }
});