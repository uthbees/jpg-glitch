// Disclaimer: AI was used to help create these tests.

// Integration tests
describe('CanvasControlsView', () => {
    let CanvasControlsView, addPublishers, elHelper, publishers, parentEl, buttons;
    
    beforeEach(() => {
        buttons = {};

        publishers = {
            update: { dispatch: jest.fn() },
            center: { dispatch: jest.fn() },
            scale:  { dispatch: jest.fn() }
        };
        
        parentEl = document.createElement('div');

        addPublishers = jest.fn(() => publishers);

        elHelper = {
            createEl: jest.fn(( tag, className, parent) => {
                const node = document.createElement(tag);
                node.className = className;
                if (parent) parent.appendChild(node);
                return node;
            }),

            createButton: jest.fn(( label, title, className, parent, onClick) => {
                const button = document.createElement('button');
                button.className = className;
                button.addEventListener('click', onClick);
                parent.appendChild(button);
                buttons[ className ] = button;
                return button;
            }),

            createLabel: jest.fn(( text, title, className, parent) => {
                const label = document.createElement('label');
                label.className = className;
                parent.appendChild(label);
                return label;
            })
        };
        
        global.define = function (deps, fn) {
            CanvasControlsView = fn(addPublishers, elHelper);
        };
        jest.isolateModules(function () {
            require("../scripts/views/canvascontrolsview.js");
        });
        delete global.define;
    });

    describe('slider', () => {
        it.each([ 'input', 'change' ])('dispatches parsed scale on %s', (eventType) => {
            const slider = CanvasControlsView(parentEl).el.querySelector('.scale-slider')
            slider.value = '2.5';
            slider.dispatchEvent(new Event(eventType));

            expect(publishers.scale.dispatch).toHaveBeenCalledWith(2.5);
            expect(publishers.update.dispatch).toHaveBeenCalledWith('scale', 2.5);
        });
        
        it('respects the min and max values', () => {
            const slider = CanvasControlsView(parentEl).el.querySelector('.scale-slider')
            
            slider.value = '0';
            slider.dispatchEvent(new Event('change'));
            expect(publishers.scale.dispatch).toHaveBeenCalledWith(0.01);
            
            slider.value = '100';
            slider.dispatchEvent(new Event('change'));
            expect(publishers.scale.dispatch).toHaveBeenCalledWith(5);
        });
    });
    
    describe('buttons', () => {
        it('dispatches center when the center button is clicked', () => {
            CanvasControlsView(parentEl);
            buttons[ 'center-button button' ].click();
            expect(publishers.center.dispatch).toHaveBeenCalledTimes(1);
        });

        it('dispatches scale(1) and update when "original" is clicked', () => {
            CanvasControlsView(parentEl);
            buttons[ 'scale-to-original-button button' ].click();
            expect(publishers.scale.dispatch).toHaveBeenCalledWith(1);
            expect(publishers.update.dispatch).toHaveBeenCalledWith('scale', 1);
        });
    });
    
    describe('setScale / setValue', () => {
        it('updates the slider without dispatching', () => {
            const view = CanvasControlsView(parentEl);
            view.setScale(4);

            expect(parseFloat(view.el.querySelector('.scale-slider').value)).toBe(4);
            expect(publishers.scale.dispatch).not.toHaveBeenCalled();
            expect(publishers.update.dispatch).not.toHaveBeenCalled();
        });

        it('setValue with key "scale" sets the scale', () => {
            const view = CanvasControlsView(parentEl);
            view.setValue('scale', 2);
            expect(parseFloat(view.el.querySelector('.scale-slider').value)).toBe(2);
        });

        it('setValue ignores unknown keys', () => {
            const view = CanvasControlsView(parentEl);
            const before = view.el.querySelector('.scale-slider').value;
            view.setValue('garbage', 99);
            expect(view.el.querySelector('.scale-slider').value).toBe(before);
        });

        // Exercises the isIgnoringInput guard, which a plain `.value = x`
        // can't, because browsers don't fire events on programmatic sets.
        it('ignores input events fired while setScale assigns the value', () => {
            const view = CanvasControlsView(parentEl);
            const slider = view.el.querySelector('.scale-slider')

            let stored = '1';
            Object.defineProperty(slider, 'value', {
                configurable: true,
                get: () => stored,
                set: (v) => {
                    stored = String(v);
                    slider.dispatchEvent(new Event('input'));
                }
            });

            view.setScale(3);
            expect(publishers.scale.dispatch).not.toHaveBeenCalled();

            // ...and the guard is released afterwards.
            slider.dispatchEvent(new Event('input'));
            expect(publishers.scale.dispatch).toHaveBeenCalledWith(3);
        });
    });
});
